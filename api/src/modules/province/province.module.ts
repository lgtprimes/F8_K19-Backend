import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProvinceEntity } from "./entities/province.entity.js";
import { ProvinceController } from "./province.controller.js";
import { ProvinceService } from "./province.service.js";



@Module({
    imports: [TypeOrmModule.forFeature([ProvinceEntity])],
    controllers: [ProvinceController],
    providers: [ProvinceService]
})
export class ProvinceModule {}