import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', nullable: true })
  userId: string;

  @Column({ name: 'user_email' })
  userEmail: string;

  @Column()
  action: string;

  @Column({ type: 'jsonb', nullable: true })
  details: object;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
