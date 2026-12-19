import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { BaseDTO } from "../../common/base.dto.js";
import { ApplicationStatus } from "../entities/application.entity.js";
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUrl } from "class-validator";
import { Expose, Transform, Type } from "class-transformer";

export class ApplicationJobSummaryDTO {
    @ApiProperty()
    @Expose()
    @Transform(({ value }) => value == null ? value : Number(value))
    @IsNumber()
    id: number;

    @ApiProperty()
    @Expose()
    @IsString()
    title: string;

    @ApiPropertyOptional({ nullable: true })
    @Expose()
    @IsOptional()
    @Transform(({ value }) => value == null ? value : Number(value))
    @IsNumber()
    minSalary?: number | null;

    @ApiPropertyOptional({ nullable: true })
    @Expose()
    @IsOptional()
    @Transform(({ value }) => value == null ? value : Number(value))
    @IsNumber()
    maxSalary?: number | null;

    @ApiPropertyOptional({ nullable: true })
    @Expose()
    @IsOptional()
    @IsString()
    workType?: string | null;

    @ApiPropertyOptional({ nullable: true })
    @Expose()
    @IsOptional()
    @IsString()
    workingTime?: string | null;

    @ApiPropertyOptional({ type: Date, nullable: true })
    @Expose()
    @IsOptional()
    @Type(() => Date)
    dueDate?: Date | null;

    @ApiProperty()
    @Expose()
    active: boolean;
}

export class ApplicationCompanySummaryDTO {
    @ApiProperty()
    @Expose()
    @Transform(({ value }) => value == null ? value : Number(value))
    @IsNumber()
    id: number;

    @ApiProperty()
    @Expose()
    @IsString()
    name: string;
}

export class ApplicationCandidateSummaryDTO {
    @ApiProperty()
    @Expose()
    @Transform(({ value }) => value == null ? value : Number(value))
    @IsNumber()
    id: number;

    @ApiProperty()
    @Expose()
    @IsString()
    name: string;

    @ApiProperty({ nullable: true })
    @Expose()
    @IsOptional()
    @IsString()
    email: string | null;
}

export class ApplicationDTO extends BaseDTO {
    @ApiProperty({ description: 'ID Ứng viên', example: 1 })
    @Expose()
    @IsNotEmpty()
    @IsNumber()
    candidateId: number;

    @ApiProperty({ description: 'ID Tin tuyển dụng', example: 10 })
    @Expose()
    @IsNotEmpty()
    @IsNumber()
    jobId: number;

    @ApiPropertyOptional({
        description: 'Đường dẫn CV đính kèm',
        example: 'https://storage.topcv.clone/cvs/my-cv.pdf',
        nullable: true,
    })
    @Expose()
    @IsOptional()
    @IsUrl()
    cvUrl?: string | null;

    @ApiPropertyOptional({ description: 'Thư giới thiệu', example: 'Tôi rất quan tâm đến vị trí NestJS Backend...' })
    @Expose()
    @IsOptional()
    @IsString()
    coverLetter?: string;

    @ApiProperty({ enum: ApplicationStatus, example: ApplicationStatus.PENDING })
    @Expose()
    @IsNotEmpty()
    @IsEnum(ApplicationStatus)
    status: ApplicationStatus;

    @ApiPropertyOptional({ type: ApplicationJobSummaryDTO, nullable: true })
    @Expose()
    @IsOptional()
    @Type(() => ApplicationJobSummaryDTO)
    job?: ApplicationJobSummaryDTO | null;

    @ApiPropertyOptional({ type: ApplicationCompanySummaryDTO, nullable: true })
    @Expose()
    @IsOptional()
    @Type(() => ApplicationCompanySummaryDTO)
    company?: ApplicationCompanySummaryDTO | null;

    @ApiPropertyOptional({ type: ApplicationCandidateSummaryDTO, nullable: true })
    @Expose()
    @IsOptional()
    @Type(() => ApplicationCandidateSummaryDTO)
    candidate?: ApplicationCandidateSummaryDTO | null;
}