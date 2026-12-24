import { InjectRepository } from "@nestjs/typeorm";
import { BaseService } from "../common/base.service.js";
import { CompanyEntity } from "./entities/company.entity.js";
import { DeepPartial, Repository } from "typeorm";
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CreateCompanyDTO } from "./dto/create-company.dto.js";
import { UserEntity, UserRole } from "../users/entities/user.entity.js";
import { UpdateCompanyDTO } from "./dto/update-company.dto.js";
import { JobEntity } from "../jobs/entities/job.entity.js";
import { PublicCompanyDTO } from "./dto/public-company.dto.js";
import { PUBLIC_JOB_FILTER } from "../common/public-job-filter.js";

type PublicCompanyRaw = {
  id: number | string;
  name: string;
  name_eng: string | null;
  description: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  open_jobs_count: number | string;
};

@Injectable()
export class CompanyService extends BaseService<CompanyEntity> {
    constructor(@InjectRepository(CompanyEntity)
        private readonly companyRepository: Repository<CompanyEntity>) {
        super(companyRepository)
    }

    async getPublicList(keyword?: string, hiringOnly = false): Promise<PublicCompanyDTO[]> {
      const query = this.createPublicCompanyQuery();
      const searchTerm = keyword?.trim();

      if (searchTerm) {
        const keywordPattern = `%${searchTerm.replace(/[!%_]/g, '!$&')}%`;
        query.andWhere(
          "(company.name ILIKE :keyword ESCAPE '!' OR COALESCE(company.nameEng, '') ILIKE :keyword ESCAPE '!' OR COALESCE(company.description, '') ILIKE :keyword ESCAPE '!')",
          { keyword: keywordPattern },
        );
      }

      if (hiringOnly) {
        query.having('COUNT(job.id) > 0');
      }

      const rows = await query
        .orderBy('company.name', 'ASC')
        .addOrderBy('company.id', 'ASC')
        .getRawMany<PublicCompanyRaw>();

      return rows.map((row) => this.mapPublicCompany(row));
    }

    async getPublicById(companyId: number): Promise<PublicCompanyDTO> {
      if (!Number.isSafeInteger(companyId) || companyId <= 0) {
        throw new NotFoundException('Không tìm thấy công ty');
      }

      const row = await this.createPublicCompanyQuery()
        .andWhere('company.id = :companyId', { companyId })
        .getRawOne<PublicCompanyRaw>();

      if (!row) {
        throw new NotFoundException('Không tìm thấy công ty');
      }

      return this.mapPublicCompany(row);
    }

    private createPublicCompanyQuery() {
      return this.companyRepository
        .createQueryBuilder('company')
        .leftJoin(
          JobEntity,
          'job',
          `job.companyId = company.id AND ${PUBLIC_JOB_FILTER}`,
        )
        .select('company.id', 'id')
        .addSelect('company.name', 'name')
        .addSelect('company.nameEng', 'name_eng')
        .addSelect('company.description', 'description')
        .addSelect('company.email', 'email')
        .addSelect('company.phone', 'phone')
        .addSelect('company.website', 'website')
        .addSelect('COUNT(job.id)', 'open_jobs_count')
        .where('company.active = true')
        .andWhere('company.deletedAt IS NULL')
        .groupBy('company.id');
    }

    private mapPublicCompany(row: PublicCompanyRaw): PublicCompanyDTO {
      return {
        id: Number(row.id),
        name: row.name,
        nameEng: row.name_eng,
        description: row.description,
        email: row.email,
        phone: row.phone,
        website: row.website,
        openJobsCount: Number(row.open_jobs_count),
      };
    }

    override async create(data: DeepPartial<CompanyEntity>) {
    try {
      return await super.create(data);
      } catch (error: unknown) {
        let dbCode: unknown;
        if (typeof error === 'object' && error !== null) {
          const databaseError = error as {
            code?: unknown;
            driverError?: { code?: unknown };
          };
          dbCode = databaseError.code ?? databaseError.driverError?.code;
        }

      if (dbCode === '23505') {
        throw new ConflictException('Mã số thuế hoặc dữ liệu duy nhất đã tồn tại');
      }
      throw error;
    }
  }

  async findByUserId(userId: number): Promise<CompanyEntity | null> {
    return this.companyRepository
      .createQueryBuilder('company')
      .innerJoin(UserEntity, 'user', 'user.id = company.userId')
      .where('user.id = :userId', { userId })
      .getOne();
  }

  async getForUser(userId: number): Promise<CompanyEntity> {
    const company = await this.findByUserId(userId);
    if (!company) {
      throw new NotFoundException('Tài khoản chưa có hồ sơ công ty');
    }

    return company;
  }

  async createForUser(userId: number, data: CreateCompanyDTO): Promise<CompanyEntity> {
    const existingProfile = await this.findByUserId(userId);

    if (existingProfile) {
      throw new ConflictException('Tài khoản đã có hồ sơ công ty');
    }

    return this.create({
      ...data,
      userId,
    });
  }

  async updateForUser(
    companyId: number,
    userId: number,
    role: UserRole,
    data: UpdateCompanyDTO,
  ): Promise<CompanyEntity> {
    await this.assertAccess(companyId, userId, role);
    return this.update(companyId, data);
  }

  async removeForUser(
    companyId: number,
    userId: number,
    role: UserRole,
  ): Promise<void> {
    await this.assertAccess(companyId, userId, role);
    return this.remove(companyId);
  }

  private async assertAccess(
    companyId: number,
    userId: number,
    role: UserRole,
  ): Promise<void> {
    if (role === UserRole.ADMIN) {
      await this.getOne(companyId);
      return;
    }

    if (role !== UserRole.COMPANY) {
      throw new ForbiddenException('Bạn không có quyền truy cập hồ sơ công ty');
    }

    const company = await this.companyRepository
      .createQueryBuilder('company')
      .innerJoin(UserEntity, 'user', 'user.id = company.userId')
      .where('company.id = :companyId', { companyId })
      .andWhere('user.id = :userId', { userId })
      .getOne();

    if (!company) {
      throw new NotFoundException('Không tìm thấy hồ sơ công ty hoặc bạn không có quyền truy cập');
    }
  }
}