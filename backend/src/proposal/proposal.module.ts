import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProposalController } from './proposal.controller';
import { ProposalService } from './proposal.service';
import { Proposal } from '../entities/proposal.entity';
import { RFP } from '../entities/rfp.entity';
import { Vendor } from '../entities/vendor.entity';
import { AiModule } from '../ai/ai.module';

@Module({
    imports: [TypeOrmModule.forFeature([Proposal, RFP, Vendor]), AiModule],
    controllers: [ProposalController],
    providers: [ProposalService],
    exports: [ProposalService],
})
export class ProposalModule { }
