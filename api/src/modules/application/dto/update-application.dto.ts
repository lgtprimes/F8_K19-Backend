import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString } from "class-validator";
import { ApplicationStatus } from "../entities/application.entity.js";

const companyDecisionStatuses = [
    ApplicationStatus.APPROVED,
    ApplicationStatus.REJECTED,
];

export class UpdateApplicationDTO {
    @ApiPropertyOptional({ enum: companyDecisionStatuses })
    @IsOptional()
    @IsIn(companyDecisionStatuses)
    status?: ApplicationStatus.APPROVED | ApplicationStatus.REJECTED;

    @IsOptional()
    @IsString()
    note?: string;
}
