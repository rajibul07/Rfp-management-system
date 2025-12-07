import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { RFP } from './rfp.entity';
import { Vendor } from './vendor.entity';

export enum ProposalStatus {
    RECEIVED = 'received',
    PARSED = 'parsed',
    UNDER_REVIEW = 'under_review',
    ACCEPTED = 'accepted',
    REJECTED = 'rejected',
}

@Entity('proposals')
export class Proposal {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column('text')
    emailBody: string;

    @Column('jsonb', { default: {} })
    parsedData: Record<string, any>;

    @Column('float', { nullable: true })
    aiScore: number;

    @Column('text', { nullable: true })
    aiAnalysis: string;

    @Column({
        type: 'enum',
        enum: ProposalStatus,
        default: ProposalStatus.RECEIVED,
    })
    status: ProposalStatus;

    @CreateDateColumn()
    receivedAt: Date;

    @ManyToOne(() => RFP, (rfp) => rfp.proposals, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'rfp_id' })
    rfp: RFP;

    @Column()
    rfp_id: string;

    @ManyToOne(() => Vendor, (vendor) => vendor.proposals, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'vendor_id' })
    vendor: Vendor;

    @Column()
    vendor_id: string;
}
