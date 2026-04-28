import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client as MinioClient } from 'minio';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { Document } from '../entities/document.entity';
import { User } from '../entities/user.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class DocumentsService {
  private minio: MinioClient;

  constructor(
    @InjectRepository(Document) private docs: Repository<Document>,
    private auditLogs: AuditLogsService,
  ) {
    this.minio = new MinioClient({
      endPoint: process.env.MINIO_ENDPOINT,
      port: Number(process.env.MINIO_PORT || 9000),
      useSSL: false,
      accessKey: process.env.MINIO_ACCESS_KEY,
      secretKey: process.env.MINIO_SECRET_KEY,
    });
    this.ensureBucket();
  }

  private async ensureBucket() {
    const bucket = process.env.MINIO_BUCKET || 'documents';
    const exists = await this.minio.bucketExists(bucket);
    if (!exists) await this.minio.makeBucket(bucket);
  }

  async upload(file: Express.Multer.File, uploader: User): Promise<Document> {
    const bucket = process.env.MINIO_BUCKET || 'documents';
    const minioKey = `${uuidv4()}.pdf`;

    await this.minio.putObject(bucket, minioKey, file.buffer, file.size, {
      'Content-Type': 'application/pdf',
    });

    const doc = this.docs.create({
      originalName: file.originalname,
      minioKey,
      uploadedBy: uploader,
    });
    await this.docs.save(doc);

    this.auditLogs.log(uploader.id, uploader.email, 'DOCUMENT_UPLOAD', {
      documentId: doc.id,
      fileName: file.originalname,
    });

    // Trigger async indexing in backend-ai
    await axios.post(`${process.env.AI_SERVICE_URL}/index`, {
      document_id: doc.id,
      minio_key: minioKey,
    }).catch(() => null); // don't fail upload if AI service is slow to start

    return doc;
  }

  findAll() {
    return this.docs.find({ relations: ['uploadedBy'], order: { createdAt: 'DESC' } });
  }

  async getPreviewUrl(id: string): Promise<string> {
    const doc = await this.docs.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Document not found');
    const bucket = process.env.MINIO_BUCKET || 'documents';
    const url = await this.minio.presignedGetObject(bucket, doc.minioKey, 300); // valid 5 menit

    // Ganti hostname internal Docker dengan URL publik agar bisa diakses browser
    const publicUrl = process.env.MINIO_PUBLIC_URL;
    if (publicUrl) {
      const internalBase = `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT || 9000}`;
      return url.replace(internalBase, publicUrl);
    }
    return url;
  }

  async remove(id: string, actor: User) {
    const doc = await this.docs.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Document not found');

    const bucket = process.env.MINIO_BUCKET || 'documents';
    await this.minio.removeObject(bucket, doc.minioKey);
    await axios.delete(`${process.env.AI_SERVICE_URL}/index/${id}`).catch(() => null);
    await this.docs.remove(doc);

    this.auditLogs.log(actor.id, actor.email, 'DOCUMENT_DELETE', {
      documentId: id,
      fileName: doc.originalName,
    });

    return { message: 'deleted' };
  }
}
