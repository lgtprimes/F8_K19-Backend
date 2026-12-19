import {
  Column, CreateDateColumn, DeleteDateColumn,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';

export abstract class BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'int', nullable: true, name: 'created_by' })
  createdBy: number | null;

  @UpdateDateColumn({ type: 'timestamptz', name: 'modified_at' })
  modifiedAt: Date;

  @Column({ type: 'int', nullable: true, name: 'modified_by' })
  modifiedBy: number | null;

  @DeleteDateColumn({ type: 'timestamptz', name: 'deleted_at' })
  deletedAt: Date | null;

  @Column({ type: 'int', nullable: true, name: 'deleted_by' })
  deletedBy: number | null;

  @Column({ type: 'boolean', default: true })
  active: boolean;
}