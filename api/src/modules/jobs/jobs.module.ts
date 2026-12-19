import { Module } from "@nestjs/common";
import { JobService } from "./jobs.service.js";
import { JobsController } from "./jobs.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { JobEntity } from "./entities/job.entity.js";
import { CompanyEntity } from "../company/entities/company.entity.js";


@Module({
    imports: [TypeOrmModule.forFeature([JobEntity, CompanyEntity])],
    controllers: [JobsController],
    providers: [JobService]
})
export class JobsModule {}