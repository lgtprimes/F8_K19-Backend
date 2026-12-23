import { InjectRepository } from "@nestjs/typeorm";
import { BaseService } from "../common/base.service.js";
import { JobEntity } from "./entities/job.entity.js";
import { Repository } from "typeorm";
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { CompanyEntity } from "../company/entities/company.entity.js";
import { CategoryEntity } from "../categories/entities/category.entity.js";
import { UserEntity, UserRole } from "../users/entities/user.entity.js";
import { CreateJobDTO } from "./dto/create-job.dto.js";
import { UpdateJobDTO } from "./dto/update-job.dto.js";
import { UpdateJobStatusDTO } from "./dto/update-job-status.dto.js";
import {
    createPaginationMeta,
    parsePaginationParams,
} from "../common/pagination.js";
import type { PaginationMeta } from "../common/pagination.js";

type JobCategoryRaw = {
    job_id: number | string;
    category_summary_id: number | string | null;
    category_summary_name: string | null;
};

type JobDetailRaw = JobCategoryRaw & {
    company_summary_id: number | string | null;
    company_summary_name: string | null;
    company_summary_description: string | null;
};

type JobListOptions = {
    page?: string;
    limit?: string;
    keyword?: string;
    workType?: string;
    companyId?: string;
};

type PaginatedJobList = {
    items: JobEntity[];
    workTypes: string[];
    pagination: PaginationMeta;
};

type RelatedJobList = {
    items: JobEntity[];
    matchType: 'category' | 'latest';
};

@Injectable()
export class JobService extends BaseService<JobEntity> {
    constructor(
        @InjectRepository(JobEntity)
        private readonly jobRepository: Repository<JobEntity>,
        @InjectRepository(CompanyEntity)
        private readonly companyRepository: Repository<CompanyEntity>,
    ) {
        super(jobRepository);
    }

    async getPaginatedListWithRelations(options: JobListOptions): Promise<PaginatedJobList> {
        const paginationOptions = parsePaginationParams(options.page, options.limit);
        const jobsQuery = this.createPublicJobsQuery();

        const keyword = options.keyword?.trim();
        if (keyword) {
            const keywordPattern = `%${this.escapeLikePattern(keyword)}%`;
            jobsQuery.andWhere(
                `(
                    job.title ILIKE :keyword ESCAPE '!'
                    OR COALESCE(job.description, '') ILIKE :keyword ESCAPE '!'
                    OR COALESCE(job.requirement, '') ILIKE :keyword ESCAPE '!'
                    OR COALESCE(job.qualification, '') ILIKE :keyword ESCAPE '!'
                    OR COALESCE(job.workType, '') ILIKE :keyword ESCAPE '!'
                )`,
                { keyword: keywordPattern },
            );
        }

        const workType = options.workType?.trim();
        if (workType && workType !== 'all') {
            jobsQuery.andWhere('job.workType = :workType', { workType });
        }

        if (options.companyId !== undefined) {
            if (!/^[1-9]\d*$/.test(options.companyId)) {
                throw new BadRequestException('Mã công ty không hợp lệ');
            }

            const companyId = Number(options.companyId);
            if (!Number.isSafeInteger(companyId)) {
                throw new BadRequestException('Mã công ty không hợp lệ');
            }

            jobsQuery.andWhere('job.companyId = :companyId', { companyId });
        }

        const jobsPromise = jobsQuery
            .orderBy('job.createdAt', 'DESC')
            .addOrderBy('job.id', 'DESC')
            .skip(paginationOptions.offset)
            .take(paginationOptions.limit)
            .getManyAndCount();

        const workTypesPromise = this.getAvailableWorkTypes();
        const [jobsResult, workTypes] = await Promise.all([jobsPromise, workTypesPromise]);
        const items = jobsResult[0];
        const totalItems = jobsResult[1];

        return {
            items,
            workTypes,
            pagination: createPaginationMeta(
                paginationOptions.page,
                paginationOptions.limit,
                totalItems,
            ),
        };
    }

    private async getAvailableWorkTypes(): Promise<string[]> {
        const rows = await this.jobRepository
            .createQueryBuilder('job')
            .select('DISTINCT job.workType', 'work_type')
            .where('job.active = true')
            .andWhere('job.deletedAt IS NULL')
            .andWhere('(job.dueDate IS NULL OR job.dueDate >= CURRENT_DATE)')
            .andWhere('job.workType IS NOT NULL')
            .andWhere("TRIM(job.workType) <> ''")
            .orderBy('job.workType', 'ASC')
            .getRawMany<{ work_type: string }>();

        const workTypes: string[] = [];
        for (const row of rows) {
            workTypes.push(row.work_type);
        }
        return workTypes;
    }

    private escapeLikePattern(value: string): string {
        return value.replace(/[!%_]/g, '!$&');
    }

    async getRelatedJobs(jobId: number): Promise<RelatedJobList> {
        const currentJob = await this.jobRepository.findOne({ where: { id: jobId } });
        if (!currentJob) {
            throw new NotFoundException(`Entity with ID ${jobId} not found`);
        }

        const jobsInSameCategory = await this.createPublicJobsQuery()
            .andWhere('job.id != :jobId', { jobId })
            .andWhere('job.categoryId = :categoryId', { categoryId: currentJob.categoryId })
            .orderBy('job.createdAt', 'DESC')
            .addOrderBy('job.id', 'DESC')
            .take(4)
            .getMany();

        if (jobsInSameCategory.length > 0) {
            return { items: jobsInSameCategory, matchType: 'category' };
        }

        const latestJobs = await this.createPublicJobsQuery()
            .andWhere('job.id != :jobId', { jobId })
            .andWhere('job.categoryId != :categoryId', { categoryId: currentJob.categoryId })
            .orderBy('job.createdAt', 'DESC')
            .addOrderBy('job.id', 'DESC')
            .take(4)
            .getMany();

        return { items: latestJobs, matchType: 'latest' };
    }

    private createPublicJobsQuery() {
        return this.jobRepository
            .createQueryBuilder('job')
            .leftJoinAndMapOne(
                'job.category',
                CategoryEntity,
                'category',
                'category.id = job.categoryId',
            )
            .leftJoinAndMapOne(
                'job.company',
                CompanyEntity,
                'company',
                'company.id = job.companyId',
            )
            .where('job.active = true')
            .andWhere('job.deletedAt IS NULL')
            .andWhere('(job.dueDate IS NULL OR job.dueDate >= CURRENT_DATE)');
    }

    async getForCompany(userId: number): Promise<JobEntity[]> {
        const company = await this.companyRepository
            .createQueryBuilder('company')
            .where('company.userId = :userId', { userId })
            .getOne();

        if (!company) {
            throw new ForbiddenException('Tài khoản chưa có hồ sơ công ty');
        }

        const { entities, raw } = await this.jobRepository
            .createQueryBuilder('job')
            .leftJoin(CategoryEntity, 'category', 'category.id = job.categoryId')
            .addSelect('job.id')
            .addSelect('category.id', 'category_summary_id')
            .addSelect('category.name', 'category_summary_name')
            .where('job.companyId = :companyId', { companyId: company.id })
            .andWhere('job.deletedAt IS NULL')
            .orderBy('job.createdAt', 'DESC')
            .getRawAndEntities<JobCategoryRaw>();

        const categoriesByJobId = new Map(
            raw.map((row) => [Number(row.job_id), row]),
        );

        return entities.map((job) => {
            const row = categoriesByJobId.get(job.id);
            if (row?.category_summary_id != null) {
                job.category = Object.assign(new CategoryEntity(), {
                    id: Number(row.category_summary_id),
                    name: row.category_summary_name,
                });
            }
            return job;
        });
    }

    async getOneWithRelations(jobId: number): Promise<JobEntity> {
        const { entities, raw } = await this.jobRepository
            .createQueryBuilder('job')
            .leftJoin(CategoryEntity, 'category', 'category.id = job.categoryId')
            .leftJoin(CompanyEntity, 'company', 'company.id = job.companyId')
            .addSelect('job.id')
            .addSelect('category.id', 'category_summary_id')
            .addSelect('category.name', 'category_summary_name')
            .addSelect('company.id', 'company_summary_id')
            .addSelect('company.name', 'company_summary_name')
            .addSelect('company.description', 'company_summary_description')
            .where('job.id = :jobId', { jobId })
            .getRawAndEntities<JobDetailRaw>();

        const job = entities[0];
        if (!job) {
            throw new NotFoundException(`Entity with ID ${jobId} not found`);
        }

        const row = raw[0];
        if (row?.category_summary_id != null) {
            job.category = Object.assign(new CategoryEntity(), {
                id: Number(row.category_summary_id),
                name: row.category_summary_name,
            });
        }
        if (row?.company_summary_id != null) {
            job.company = Object.assign(new CompanyEntity(), {
                id: Number(row.company_summary_id),
                name: row.company_summary_name,
                description: row.company_summary_description,
            });
        }

        return job;
    }

    async createForCompany(userId: number, data: CreateJobDTO): Promise<JobEntity> {
        this.assertSalaryRange(data.minSalary, data.maxSalary);

        const company = await this.companyRepository
            .createQueryBuilder('company')
            .innerJoin(UserEntity, 'user', 'user.id = company.userId')
            .where('user.id = :userId', { userId })
            .getOne();

        if (!company) {
            throw new ForbiddenException('Tài khoản chưa có hồ sơ công ty');
        }

        return this.create({
            ...data,
            companyId: company.id,
        });
    }

    async updateForUser(
        jobId: number,
        userId: number,
        role: UserRole,
        data: UpdateJobDTO,
    ): Promise<JobEntity> {
        const currentJob = await this.assertAccess(jobId, userId, role);
        this.assertSalaryRange(
            data.minSalary !== undefined ? data.minSalary : currentJob.minSalary,
            data.maxSalary !== undefined ? data.maxSalary : currentJob.maxSalary,
        );
        return this.update(jobId, data);
    }

    async updateStatusForUser(
        jobId: number,
        userId: number,
        role: UserRole,
        data: UpdateJobStatusDTO,
    ): Promise<JobEntity> {
        await this.assertAccess(jobId, userId, role);
        return this.update(jobId, { active: data.active });
    }

    async removeForUser(
        jobId: number,
        userId: number,
        role: UserRole,
    ): Promise<void> {
        await this.assertAccess(jobId, userId, role);
        return this.remove(jobId);
    }

    private async assertAccess(
        jobId: number,
        userId: number,
        role: UserRole,
    ): Promise<JobEntity> {
        const query = this.jobRepository
            .createQueryBuilder('job')
            .where('job.id = :jobId', { jobId });

        if (role !== UserRole.ADMIN) {
            query
                .innerJoin(CompanyEntity, 'company', 'company.id = job.companyId')
                .innerJoin(UserEntity, 'user', 'user.id = company.userId')
                .andWhere('user.id = :userId', { userId });
        }

        const job = await query.getOne();
        if (!job) {
            throw new NotFoundException('Không tìm thấy job hoặc bạn không có quyền truy cập');
        }
        return job;
    }

    private assertSalaryRange(
        minSalary: number | null | undefined,
        maxSalary: number | null | undefined,
    ): void {
        if (minSalary != null && maxSalary != null && minSalary > maxSalary) {
            throw new BadRequestException('Mức lương tối thiểu không được lớn hơn mức lương tối đa');
        }
    }
}