import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { RfpService } from './rfp.service';
import { CreateRFPDto, SendRFPDto } from './dto/create-rfp.dto';

@Controller('api/rfps')
export class RfpController {
    constructor(private readonly rfpService: RfpService) { }

    @Post()
    create(@Body() createRfpDto: CreateRFPDto) {
        return this.rfpService.create(createRfpDto);
    }

    @Get()
    findAll() {
        return this.rfpService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.rfpService.findOne(id);
    }

    @Post(':id/send')
    sendToVendors(@Param('id') id: string, @Body() sendRfpDto: SendRFPDto) {
        return this.rfpService.sendToVendors(id, sendRfpDto);
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() updateData: any) {
        return this.rfpService.update(id, updateData);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.rfpService.remove(id);
    }
}
