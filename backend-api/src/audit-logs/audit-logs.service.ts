import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class AuditLogsService {
  constructor(@InjectRepository(AuditLog) private logs: Repository<AuditLog>) {}

  log(userId: string | null, userEmail: string, action: string, details?: object): void {
    this.logs.save(this.logs.create({ userId, userEmail, action, details })).catch(() => null);
  }

  findAll() {
    return this.logs.find({ order: { createdAt: 'DESC' }, take: 500 });
  }
}
