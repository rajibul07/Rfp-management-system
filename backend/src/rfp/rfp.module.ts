import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RfpController } from './rfp.controller';
import { RfpService } from './rfp.service';
import { RFP } from '../entities/rfp.entity';
import { Vendor } from '../entities/vendor.entity';
import { AiModule } from '../ai/ai.module';
import { EmailModule } from '../email/email.module';

@Module({
    imports: [TypeOrmModule.forFeature([RFP, Vendor]), AiModule, EmailModule],
    controllers: [RfpController],
    providers: [RfpService],
    exports: [RfpService],
})
export class RfpModule { }
