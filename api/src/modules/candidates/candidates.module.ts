import { Module } from "@nestjs/common";
import { CandidateService } from "./candidates.service.js";
import { CandidateController } from "./candidates.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CandidateEntity } from "./entities/candidate.entity.js";

@Module({
    imports: [TypeOrmModule.forFeature([CandidateEntity])],
    controllers: [CandidateController],
    providers: [CandidateService]
})
export class CandidateModule {}