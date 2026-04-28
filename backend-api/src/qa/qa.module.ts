import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QAHistory } from '../entities/qa-history.entity';
import { Document } from '../entities/document.entity';
import { QAController } from './qa.controller';
import { QAService } from './qa.service';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [TypeOrmModule.forFeature([QAHistory, Document]), AuditLogsModule],
  controllers: [QAController],
  providers: [QAService],
})
export class QAModule {}
