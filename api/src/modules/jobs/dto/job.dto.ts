import { IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";
import { BaseDTO } from "../../common/base.dto.js";
import { Expose, Transform, Type } from "class-transformer";
import { CategoryEntity } from "../../categories/entities/category.entity.js";
import { CompanyEntity } from "../../company/entities/company.entity.js";

class JobCategorySummaryDTO {
    @Expose()
    @Transform(({ value }) => value == null ? value : Number(value))
    id: number;

    @Expose()
    @IsString()
    name: string;
}

class JobCompanySummaryDTO {
    @Expose()
    @Transform(({ value }) => value == null ? value : Number(value))
    id: number;

    @Expose()
    @IsString()
    name: string;

    @Expose()
    @IsOptional()
    @IsString()
    description?: string | null;
}


export class JobDTO extends BaseDTO {
    @Expose()
    @Transform(({ value }) => Number(value))
    @IsNotEmpty()
    @IsNumber()
    categoryId: number;

    @Expose()
    @Transform(({ value }) => Number(value))
    @IsNotEmpty()
    @IsNumber()
    companyId: number;

    @Expose()
    @IsNotEmpty()
    @IsString()
    title: string;

    @Expose()
    @IsOptional()
    @IsString()
    description?: string;

    @Expose()
    @IsOptional()
    @IsString()
    requirement?: string;

    @Expose()
    @IsOptional()
    @IsString()
    benefit?: string;

    @Expose()
    @IsOptional()
    @IsNumber()
    experience?: number;

    @Expose()
    @IsOptional()
    @IsDateString()
    dueDate?: Date;

    @Expose()
    @IsOptional()
    @IsInt()
    @Min(1)
    @IsNumber()
    quantity?: number;

    @Expose()
    @IsOptional()
    @IsNumber()
    @Min(0)
    minSalary?: number;

    @Expose()
    @IsOptional()
    @IsNumber()
    @Min(0)
    maxSalary?: number;

    @Expose()
    @IsOptional()
    @IsString()
    qualification?: string;

    @Expose()
    @IsOptional()
    @IsString()
    workType?: string;

    @Expose()
    @IsOptional()
    @IsString()
    workingTime?: string;

    @Expose()
    @Type(() => JobCategorySummaryDTO)
    category?: CategoryEntity;

    @Expose()
    @Type(() => JobCompanySummaryDTO)
    company?: CompanyEntity;
}