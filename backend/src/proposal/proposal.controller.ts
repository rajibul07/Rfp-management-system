import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ProposalService } from './proposal.service';
import { ParseProposalDto } from './dto/parse-proposal.dto';

@Controller('api/proposals')
export class ProposalController {
    constructor(private readonly proposalService: ProposalService) { }

    @Post('parse')
    parseAndCreate(@Body() parseProposalDto: ParseProposalDto) {
        return this.proposalService.parseAndCreate(parseProposalDto);
    }

    @Get('rfp/:rfpId')
    findByRFP(@Param('rfpId') rfpId: string) {
        return this.proposalService.findByRFP(rfpId);
    }

    @Get('rfp/:rfpId/compare')
    compareProposals(@Param('rfpId') rfpId: string) {
        return this.proposalService.compareProposals(rfpId);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.proposalService.findOne(id);
    }

    @Post(':id/rescore')
    rescore(@Param('id') id: string) {
        return this.proposalService.rescore(id);
    }
}
