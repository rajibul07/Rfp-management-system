import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proposal, ProposalStatus } from '../entities/proposal.entity';
import { RFP } from '../entities/rfp.entity';
import { Vendor } from '../entities/vendor.entity';
import { AiService } from '../ai/ai.service';
import { ParseProposalDto } from './dto/parse-proposal.dto';

@Injectable()
export class ProposalService {
    constructor(
        @InjectRepository(Proposal)
        private proposalRepository: Repository<Proposal>,
        @InjectRepository(RFP)
        private rfpRepository: Repository<RFP>,
        @InjectRepository(Vendor)
        private vendorRepository: Repository<Vendor>,
        private aiService: AiService,
    ) { }

    async parseAndCreate(parseProposalDto: ParseProposalDto): Promise<Proposal> {
        const rfp = await this.rfpRepository.findOne({
            where: { id: parseProposalDto.rfpId },
        });
        const vendor = await this.vendorRepository.findOne({
            where: { id: parseProposalDto.vendorId },
        });

        if (!rfp || !vendor) {
            throw new NotFoundException('RFP or Vendor not found');
        }

        // Use AI to parse vendor response
        console.log('Calling AI service to parse response...');
        const parsedData = await this.aiService.parseVendorResponse(
            parseProposalDto.emailBody,
            rfp,
        );

        // Create proposal
        const proposal = this.proposalRepository.create({
            emailBody: parseProposalDto.emailBody,
            parsedData,
            rfp_id: rfp.id,
            vendor_id: vendor.id,
            status: ProposalStatus.PARSED,
        });

        const savedProposal = await this.proposalRepository.save(proposal);

        // Score the proposal
        const scoring = await this.aiService.scoreProposal(savedProposal, rfp);
        savedProposal.aiScore = scoring.score;
        savedProposal.aiAnalysis = scoring.analysis;

        return await this.proposalRepository.save(savedProposal);
    }

    async findByRFP(rfpId: string): Promise<Proposal[]> {
        return await this.proposalRepository.find({
            where: { rfp_id: rfpId },
            relations: ['vendor'],
            order: { aiScore: 'DESC' },
        });
    }

    async findOne(id: string): Promise<Proposal> {
        return await this.proposalRepository.findOne({
            where: { id },
            relations: ['rfp', 'vendor'],
        });
    }

    async compareProposals(rfpId: string): Promise<any> {
        const rfp = await this.rfpRepository.findOne({
            where: { id: rfpId },
        });
        const proposals = await this.findByRFP(rfpId);

        if (proposals.length === 0) {
            return { message: 'No proposals to compare' };
        }

        const comparison = await this.aiService.compareProposals(proposals, rfp);
        return {
            proposals,
            comparison,
        };
    }

    async rescore(id: string): Promise<Proposal> {
        const proposal = await this.proposalRepository.findOne({
            where: { id },
            relations: ['rfp'],
        });

        if (!proposal) {
            throw new Error('Proposal not found');
        }

        const scoring = await this.aiService.scoreProposal(proposal, proposal.rfp);
        proposal.aiScore = scoring.score;
        proposal.aiAnalysis = scoring.analysis;

        return await this.proposalRepository.save(proposal);
    }
}
