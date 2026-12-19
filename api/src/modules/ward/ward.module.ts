import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { WardEntity } from "./entities/ward.entity.js";
import { WardController } from "./ward.controller.js";
import { WardService } from "./ward.service.js";

@Module({
    imports: [TypeOrmModule.forFeature([WardEntity])],
    controllers: [WardController],
    providers: [WardService]
})
export class WardModule {}