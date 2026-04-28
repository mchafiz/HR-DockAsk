import {
  Controller, Get, Post, Delete, Param,
  UseGuards, UploadedFile, UseInterceptors, Request,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';

@Controller('admin/documents')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DocumentsController {
  constructor(private docs: DocumentsService) {}

  @Post()
  @Roles('admin')
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    fileFilter: (_, file, cb) => {
      if (file.mimetype !== 'application/pdf') return cb(new BadRequestException('Only PDF files are allowed'), false);
      cb(null, true);
    },
    limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  }))
  upload(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.docs.upload(file, req.user);
  }

  @Get()
  @Roles('admin')
  findAll() {
    return this.docs.findAll();
  }

  @Get(':id/preview')
  @Roles('admin')
  async preview(@Param('id') id: string) {
    const url = await this.docs.getPreviewUrl(id);
    return { url };
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string, @Request() req) {
    return this.docs.remove(id, req.user);
  }
}
