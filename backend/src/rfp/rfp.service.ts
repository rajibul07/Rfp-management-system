import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RFP, RFPStatus } from '../entities/rfp.entity';
import { Vendor } from '../entities/vendor.entity';
import { AiService } from '../ai/ai.service';
import { EmailService } from '../email/email.service';
import { CreateRFPDto, SendRFPDto } from './dto/create-rfp.dto';

@Injectable()
export class RfpService {
    constructor(
        @InjectRepository(RFP)
        private rfpRepository: Repository<RFP>,
        @InjectRepository(Vendor)
        private vendorRepository: Repository<Vendor>,
        private aiService: AiService,
        private emailService: EmailService,
    ) { }

    async create(createRfpDto: CreateRFPDto): Promise<RFP> {
        // Use AI to parse natural language description
        const parsed = await this.aiService.parseNaturalLanguageRFP(
            createRfpDto.naturalLanguageDescription,
        );

        const rfp = this.rfpRepository.create({
            title: parsed.title,
            description: parsed.description,
            budget: parsed.budget,
            deliveryTimeline: parsed.deliveryTimeline,
            requirements: parsed.requirements,
            status: RFPStatus.DRAFT,
        });

        return await this.rfpRepository.save(rfp);
    }

    async findAll(): Promise<RFP[]> {
        return await this.rfpRepository.find({
            relations: ['selectedVendors', 'proposals'],
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(id: string): Promise<RFP> {
        return await this.rfpRepository.findOne({
            where: { id },
            relations: ['selectedVendors', 'proposals', 'proposals.vendor'],
        });
    }

    async sendToVendors(id: string, sendRfpDto: SendRFPDto): Promise<any> {
        const rfp = await this.rfpRepository.findOne({ where: { id } });
        if (!rfp) {
            throw new Error('RFP not found');
        }

        // Fetch vendors
        const vendors = await this.vendorRepository.findByIds(sendRfpDto.vendorIds);

        // Send emails
        const results = await this.emailService.sendRFPToVendors(vendors, rfp);

        // Update RFP status and selected vendors
        rfp.selectedVendors = vendors;
        rfp.status = RFPStatus.SENT;
        await this.rfpRepository.save(rfp);

        return {
            message: 'RFP sent to vendors',
            sent: results.sent,
            failed: results.failed,
        };
    }

    async update(id: string, updateData: Partial<RFP>): Promise<RFP> {
        await this.rfpRepository.update(id, updateData);
        return this.findOne(id);
    }

    async remove(id: string): Promise<void> {
        await this.rfpRepository.delete(id);
    }
}
