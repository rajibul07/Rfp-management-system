import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class ParseProposalDto {
    @IsString()
    @IsNotEmpty()
    emailBody: string;

    @IsUUID()
    @IsNotEmpty()
    rfpId: string;

    @IsUUID()
    @IsNotEmpty()
    vendorId: string;
}
