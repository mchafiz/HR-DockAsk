import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DocumentsModule } from './documents/documents.module';
import { QAModule } from './qa/qa.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { User } from './entities/user.entity';
import { Document } from './entities/document.entity';
import { QAHistory } from './entities/qa-history.entity';
import { AuditLog } from './entities/audit-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [User, Document, QAHistory, AuditLog],
      synchronize: false, // schema is managed by init.sql
    }),
    AuthModule,
    UsersModule,
    DocumentsModule,
    QAModule,
    AuditLogsModule,
  ],
})
export class AppModule {}
