import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vendor } from '../entities/vendor.entity';
import { CreateVendorDto } from './dto/create-vendor.dto';

@Injectable()
export class VendorService {
    constructor(
        @InjectRepository(Vendor)
        private vendorRepository: Repository<Vendor>,
    ) { }

    async create(createVendorDto: CreateVendorDto): Promise<Vendor> {
        const vendor = this.vendorRepository.create(createVendorDto);
        return await this.vendorRepository.save(vendor);
    }

    async findAll(): Promise<Vendor[]> {
        return await this.vendorRepository.find({
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(id: string): Promise<Vendor> {
        return await this.vendorRepository.findOne({
            where: { id },
            relations: ['proposals'],
        });
    }

    async update(id: string, updateData: Partial<Vendor>): Promise<Vendor> {
        await this.vendorRepository.update(id, updateData);
        return this.findOne(id);
    }

    async remove(id: string): Promise<void> {
        await this.vendorRepository.delete(id);
    }
}
