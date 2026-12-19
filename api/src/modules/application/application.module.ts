import { Module } from "@nestjs/common";
import { ApplicationService } from "./application.service.js";
import { ApplicationController } from "./application.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ApplicationEntity } from "./entities/application.entity.js";
import { CandidateEntity } from "../candidates/entities/candidate.entity.js";
import { JobEntity } from "../jobs/entities/job.entity.js";
import { CompanyEntity } from "../company/entities/company.entity.js";

@Module({
    imports: [
        TypeOrmModule.forFeature([
            ApplicationEntity,
            CandidateEntity,
            JobEntity,
            CompanyEntity,
        ]),
    ],
    controllers: [ApplicationController],
    providers: [ApplicationService],
})
export class ApplicationModule {}