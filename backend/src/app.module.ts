import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration';
import { RfpModule } from './rfp/rfp.module';
import { VendorModule } from './vendor/vendor.module';
import { ProposalModule } from './proposal/proposal.module';
import { AiModule } from './ai/ai.module';
import { EmailModule } from './email/email.module';
import { RFP } from './entities/rfp.entity';
import { Vendor } from './entities/vendor.entity';
import { Proposal } from './entities/proposal.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host'),
        port: configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        entities: [RFP, Vendor, Proposal],
        synchronize: true, // Set to false in production, use migrations
        logging: process.env.NODE_ENV === 'development',
      }),
      inject: [ConfigService],
    }),
    RfpModule,
    VendorModule,
    ProposalModule,
    AiModule,
    EmailModule,
  ],
})
export class AppModule { }
