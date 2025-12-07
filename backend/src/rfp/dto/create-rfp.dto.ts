import { IsString, IsNotEmpty, IsOptional, IsNumber, IsObject } from 'class-validator';

export class CreateRFPDto {
    @IsString()
    @IsNotEmpty()
    naturalLanguageDescription: string;
}

export class SendRFPDto {
    @IsNotEmpty()
    vendorIds: string[];
}
