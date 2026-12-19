import { Controller, Get, Param, ParseIntPipe, UseInterceptors } from "@nestjs/common";
import { ProvinceService } from "./province.service.js";
import { TransformInterceptor } from "../common/interceptors/transform.interceptor.js";

@UseInterceptors(TransformInterceptor)
@Controller('province')
export class ProvinceController {
    constructor(private readonly provinceService: ProvinceService) {}

    @Get()
    async findAll() {
        return await this.provinceService.findAll();
    }

    @Get(':id')
    async findByProvinceId(@Param('id', ParseIntPipe) id: number) {
        return await this.provinceService.findOne(id);
    }

}