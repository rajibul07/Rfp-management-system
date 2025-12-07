import { IsString, IsEmail, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class CreateVendorDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsOptional()
    contactPerson?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsObject()
    @IsOptional()
    capabilities?: Record<string, any>;
}
