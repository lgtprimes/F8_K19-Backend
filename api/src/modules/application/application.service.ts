import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, SelectQueryBuilder } from "typeorm";
import { BaseService } from "../common/base.service.js";
import { CandidateEntity } from "../candidates/entities/candidate.entity.js";
import { CompanyEntity } from "../company/entities/company.entity.js";
import { JobEntity } from "../jobs/entities/job.entity.js";
import { UserEntity, UserRole } from "../users/entities/user.entity.js";
import { ApplicationEntity, ApplicationStatus } from "./entities/application.entity.js";
import { CreateApplicationDTO } from "./dto/create-application.dto.js";
import { UpdateApplicationDTO } from "./dto/update-application.dto.js";

type ApplicationJobSummary = {
    id: number;
    title: string;
    minSalary: number | null;
    maxSalary: number | null;
    workType: string | null;
    workingTime: string | null;
    dueDate: Date | string | null;
    active: boolean;
};

type ApplicationCompanySummary = {
    id: number;
    name: string;
};

type ApplicationCandidateSummary = {
    id: number;
    name: string;
    email: string | null;
};

type ApplicationWithSummary = Pick<
    ApplicationEntity,
    | "id"
    | "createdAt"
    | "createdBy"
    | "modifiedAt"
    | "modifiedBy"
    | "deletedAt"
    | "deletedBy"
    | "active"
    | "candidateId"
    | "jobId"
    | "cvUrl"
    | "coverLetter"
    | "status"
> & {
    job: ApplicationJobSummary | null;
    company: ApplicationCompanySummary | null;
    candidate: ApplicationCandidateSummary | null;
};

type ApplicationSummaryRaw = {
    application_id: number | string;
    job_summary_id: number | string | null;
    job_summary_title: string | null;
    job_summary_min_salary: number | string | null;
    job_summary_max_salary: number | string | null;
    job_summary_work_type: string | null;
    job_summary_working_time: string | null;
    job_summary_due_date: Date | string | null;
    job_summary_active: boolean | null;
    company_summary_id: number | string | null;
    company_summary_name: string | null;
    candidate_summary_id: number | string | null;
    candidate_summary_name: string | null;
    candidate_summary_email: string | null;
    candidate_summary_user_email: string | null;
};

@Injectable()
export class ApplicationService extends BaseService<ApplicationEntity> {
    constructor(
        @InjectRepository(ApplicationEntity)
        private readonly applicationRepository: Repository<ApplicationEntity>,
        @InjectRepository(CandidateEntity)
        private readonly candidateRepository: Repository<CandidateEntity>,
        @InjectRepository(JobEntity)
        private readonly jobRepository: Repository<JobEntity>,
    ) {
        super(applicationRepository);
    }

    async createForCandidate(
        userId: number,
        data: CreateApplicationDTO,
    ): Promise<ApplicationEntity> {
        const candidate = await this.candidateRepository
            .createQueryBuilder('candidate')
            .innerJoin(UserEntity, 'user', 'user.id = candidate.userId')
            .where('user.id = :userId', { userId })
            .getOne();

        if (!candidate) {
            throw new ForbiddenException('Tài khoản chưa có hồ sơ ứng viên');
        }

        const job = await this.jobRepository
            .createQueryBuilder('job')
            .where('job.id = :jobId', { jobId: data.jobId })
            .getOne();

        if (!job) {
            throw new NotFoundException('Không tìm thấy tin tuyển dụng');
        }

        const existingApplication = await this.applicationRepository
            .createQueryBuilder('application')
            .where('application.candidateId = :candidateId', {
                candidateId: candidate.id,
            })
            .andWhere('application.jobId = :jobId', { jobId: data.jobId })
            .getOne();

        if (existingApplication) {
            throw new ConflictException('Bạn đã ứng tuyển công việc này rồi');
        }

        return this.create({
            ...data,
            cvUrl: null,
            candidateId: candidate.id,
            status: ApplicationStatus.PENDING,
        });
    }

    async findAllForUser(userId: number, role: UserRole): Promise<ApplicationWithSummary[]> {
        const { entities, raw } = await this.createSummaryQuery(userId, role)
            .getRawAndEntities<ApplicationSummaryRaw>();

        const summariesByApplicationId = new Map(
            raw.map((row) => [Number(row.application_id), row]),
        );

        return entities.map((application) => this.mapApplicationSummary(
            application,
            summariesByApplicationId.get(application.id),
        ));
    }

    async findOneForUser(
        applicationId: number,
        userId: number,
        role: UserRole,
    ): Promise<ApplicationWithSummary> {
        const { entities, raw } = await this.createSummaryQuery(userId, role)
            .andWhere('application.id = :applicationId', { applicationId })
            .getRawAndEntities<ApplicationSummaryRaw>();
        const application = entities[0];

        if (!application) {
            throw new NotFoundException('Không tìm thấy đơn ứng tuyển hoặc bạn không có quyền truy cập');
        }

        return this.mapApplicationSummary(application, raw[0]);
    }

    async updateForCompany(
        applicationId: number,
        userId: number,
        role: UserRole,
        data: UpdateApplicationDTO,
    ): Promise<ApplicationEntity> {
        if (role === UserRole.COMPANY) {
            await this.findOneForUser(applicationId, userId, role);
        } else if (role !== UserRole.ADMIN) {
            throw new ForbiddenException('Bạn không có quyền cập nhật đơn ứng tuyển');
        }

        return this.update(applicationId, data);
    }

    async removeForCandidate(
        applicationId: number,
        userId: number,
        role: UserRole,
    ): Promise<void> {
        if (role === UserRole.CANDIDATE) {
            await this.findOneForUser(applicationId, userId, role);
        } else if (role !== UserRole.ADMIN) {
            throw new ForbiddenException('Bạn không có quyền xóa đơn ứng tuyển');
        }

        return this.remove(applicationId);
    }

    private createSummaryQuery(
        userId: number,
        role: UserRole,
    ): SelectQueryBuilder<ApplicationEntity> {
        const query = this.applicationRepository
            .createQueryBuilder('application')
            .leftJoin('application.candidate', 'candidate')
            .leftJoin(UserEntity, 'candidateUser', 'candidateUser.id = candidate.userId')
            .leftJoin('application.job', 'job')
            .leftJoin(CompanyEntity, 'company', 'company.id = job.companyId')
            .leftJoin(UserEntity, 'companyUser', 'companyUser.id = company.userId')
            .addSelect('application.id')
            .addSelect('job.id', 'job_summary_id')
            .addSelect('job.title', 'job_summary_title')
            .addSelect('job.minSalary', 'job_summary_min_salary')
            .addSelect('job.maxSalary', 'job_summary_max_salary')
            .addSelect('job.workType', 'job_summary_work_type')
            .addSelect('job.workingTime', 'job_summary_working_time')
            .addSelect('job.dueDate', 'job_summary_due_date')
            .addSelect('job.active', 'job_summary_active')
            .addSelect('company.id', 'company_summary_id')
            .addSelect('company.name', 'company_summary_name')
            .addSelect('candidate.id', 'candidate_summary_id')
            .addSelect('candidate.name', 'candidate_summary_name')
            .addSelect('candidate.email', 'candidate_summary_email')
            .addSelect('candidateUser.email', 'candidate_summary_user_email');

        if (role === UserRole.ADMIN) {
            return query;
        }

        if (role === UserRole.CANDIDATE) {
            return query.where('candidateUser.id = :userId', { userId });
        }

        if (role === UserRole.COMPANY) {
            return query.where('companyUser.id = :userId', { userId });
        }

        throw new ForbiddenException('Role không được phép truy cập đơn ứng tuyển');
    }

    private mapApplicationSummary(
        application: ApplicationEntity,
        row?: ApplicationSummaryRaw,
    ): ApplicationWithSummary {
        const job: ApplicationJobSummary | null = row?.job_summary_id == null
            ? null
            : {
                id: Number(row.job_summary_id),
                title: row.job_summary_title ?? '',
                minSalary: row.job_summary_min_salary == null
                    ? null
                    : Number(row.job_summary_min_salary),
                maxSalary: row.job_summary_max_salary == null
                    ? null
                    : Number(row.job_summary_max_salary),
                workType: row.job_summary_work_type,
                workingTime: row.job_summary_working_time,
                dueDate: row.job_summary_due_date,
                active: Boolean(row.job_summary_active),
            };
        const company: ApplicationCompanySummary | null = row?.company_summary_id == null
            ? null
            : {
                id: Number(row.company_summary_id),
                name: row.company_summary_name ?? '',
            };
        const candidate: ApplicationCandidateSummary | null = row?.candidate_summary_id == null
            ? null
            : {
                id: Number(row.candidate_summary_id),
                name: row.candidate_summary_name ?? '',
                email: row.candidate_summary_user_email ?? row.candidate_summary_email,
            };

        return {
            id: application.id,
            createdAt: application.createdAt,
            createdBy: application.createdBy,
            modifiedAt: application.modifiedAt,
            modifiedBy: application.modifiedBy,
            deletedAt: application.deletedAt,
            deletedBy: application.deletedBy,
            active: application.active,
            candidateId: application.candidateId,
            jobId: application.jobId,
            cvUrl: application.cvUrl,
            coverLetter: application.coverLetter,
            status: application.status,
            job,
            company,
            candidate,
        };
    }
}
