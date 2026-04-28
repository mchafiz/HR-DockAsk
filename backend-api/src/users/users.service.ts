import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private auditLogs: AuditLogsService,
  ) {}

  findAll() {
    return this.users.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async setStatus(id: string, isActive: boolean, actor: User) {
    const user = await this.findOne(id);
    user.isActive = isActive;
    await this.users.save(user);

    this.auditLogs.log(actor.id, actor.email, isActive ? 'USER_ENABLE' : 'USER_DISABLE', {
      targetUserId: user.id,
      targetUserEmail: user.email,
    });

    return user;
  }
}
