import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToMany,
    OneToMany,
} from 'typeorm';
import { RFP } from './rfp.entity';
import { Proposal } from './proposal.entity';

@Entity('vendors')
export class Vendor {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column({ unique: true })
    email: string;

    @Column({ nullable: true })
    contactPerson: string;

    @Column({ nullable: true })
    phone: string;

    @Column('jsonb', { default: {} })
    capabilities: Record<string, any>;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @ManyToMany(() => RFP, (rfp) => rfp.selectedVendors)
    rfps: RFP[];

    @OneToMany(() => Proposal, (proposal) => proposal.vendor)
    proposals: Proposal[];
}
