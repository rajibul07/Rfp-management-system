import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  OneToMany,
  JoinTable,
} from 'typeorm';
import { Vendor } from './vendor.entity';
import { Proposal } from './proposal.entity';

export enum RFPStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  IN_REVIEW = 'in_review',
  AWARDED = 'awarded',
  CANCELLED = 'cancelled',
}

@Entity('rfps')
export class RFP {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column('decimal', { precision: 12, scale: 2, nullable: true })
  budget: number;

  @Column({ nullable: true })
  deliveryTimeline: string;

  @Column('jsonb', { default: {} })
  requirements: Record<string, any>;

  @Column({
    type: 'enum',
    enum: RFPStatus,
    default: RFPStatus.DRAFT,
  })
  status: RFPStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToMany(() => Vendor, (vendor) => vendor.rfps)
  @JoinTable({
    name: 'rfp_vendors',
    joinColumn: { name: 'rfp_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'vendor_id', referencedColumnName: 'id' },
  })
  selectedVendors: Vendor[];

  @OneToMany(() => Proposal, (proposal) => proposal.rfp)
  proposals: Proposal[];
}
