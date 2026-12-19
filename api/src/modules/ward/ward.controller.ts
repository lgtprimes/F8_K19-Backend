import { Controller, Get, Param, ParseIntPipe } from "@nestjs/common";
import { WardService } from "./ward.service.js";



@Controller('ward')
export class WardController {
    constructor(private readonly wardService: WardService) {}

    @Get()
    async findAll() {
        return await this.wardService.findAll()
    }


    @Get(':id')
    async findByProvince(@Param('id', ParseIntPipe) id: number) {
        return await this.wardService.findByProvince(id);
    }
}