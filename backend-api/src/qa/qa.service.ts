import { Injectable, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import axios from 'axios';
import { QAHistory } from '../entities/qa-history.entity';
import { Document } from '../entities/document.entity';
import { User } from '../entities/user.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class QAService {
  constructor(
    @InjectRepository(QAHistory) private history: Repository<QAHistory>,
    @InjectRepository(Document) private documents: Repository<Document>,
    private auditLogs: AuditLogsService,
  ) {}

  async ask(question: string, user: User) {
    if (!user.isActive) {
      throw new ForbiddenException('Akun Anda dinonaktifkan. Hubungi admin untuk informasi lebih lanjut.');
    }
    if (!question?.trim()) throw new BadRequestException('Pertanyaan tidak boleh kosong');
    if (question.length > 500) throw new BadRequestException('Pertanyaan terlalu panjang (maks 500 karakter)');

    const { data } = await axios.post<{ answer: string; sources: any[] }>(
      `${process.env.AI_SERVICE_URL}/qa`,
      { question, top_k: 5 },
    );

    // Enrich sources with document names
    const docIds = [...new Set(data.sources.map(s => s.document_id).filter(Boolean))];
    const docs = docIds.length
      ? await this.documents.find({ where: { id: In(docIds) } })
      : [];
    const docMap = Object.fromEntries(docs.map(d => [d.id, d.originalName]));

    const enrichedSources = data.sources.map(s => ({
      document_id: s.document_id,
      document_name: docMap[s.document_id] || 'Unknown',
      page: s.page,
      score: s.score,
    }));

    const entry = this.history.create({
      user,
      question,
      answer: data.answer,
      sources: enrichedSources,
    });
    await this.history.save(entry);

    this.auditLogs.log(user.id, user.email, 'QA_ASK', { question });

    return { answer: data.answer, sources: enrichedSources, id: entry.id };
  }

  findHistory(userId: string) {
    return this.history.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }
}
