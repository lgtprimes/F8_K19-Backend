import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import { BaseService } from "../common/base.service.js";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CandidateEntity } from "./entities/candidate.entity.js";
import { UserEntity, UserRole } from "../users/entities/user.entity.js";
import { CreateCandidateDto } from "./dto/create-candidate.dto.js";
import { UpdateCandidateDto } from "./dto/update-candidate.dto.js";



@Injectable()
export class CandidateService extends BaseService<CandidateEntity> {
    constructor(
        @InjectRepository(CandidateEntity)
        private readonly candidateRepository: Repository<CandidateEntity>
    ) {
        super(candidateRepository);
    }

    async findByUserId(userId: number): Promise<CandidateEntity | null> {
        return this.candidateRepository
            .createQueryBuilder('candidate')
            .innerJoin(UserEntity, 'user', 'user.id = candidate.userId')
            .where('user.id = :userId', { userId })
            .getOne();
    }

    async createForUser(userId: number, data: CreateCandidateDto): Promise<CandidateEntity> {
        const existingProfile = await this.findByUserId(userId);

        if (existingProfile) {
            throw new ConflictException('Tài khoản đã có hồ sơ ứng viên');
        }

        return this.create({ ...data, userId });
    }

    async findOneForUser(
        candidateId: number,
        userId: number,
        role: UserRole,
    ): Promise<CandidateEntity> {
        const query = this.candidateRepository
            .createQueryBuilder('candidate')
            .where('candidate.id = :candidateId', { candidateId });

        if (role === UserRole.CANDIDATE) {
            query
                .innerJoin(UserEntity, 'user', 'user.id = candidate.userId')
                .andWhere('user.id = :userId', { userId });
        } else if (role !== UserRole.COMPANY && role !== UserRole.ADMIN) {
            throw new ForbiddenException('Bạn không có quyền xem hồ sơ ứng viên');
        }

        const candidate = await query.getOne();
        if (!candidate) {
            throw new NotFoundException('Không tìm thấy hồ sơ hoặc bạn không có quyền truy cập');
        }

        return candidate;
    }

    async updateForUser(
        candidateId: number,
        userId: number,
        role: UserRole,
        data: UpdateCandidateDto,
    ): Promise<CandidateEntity> {
        if (role === UserRole.CANDIDATE) {
            await this.findOneForUser(candidateId, userId, role);
        } else if (role !== UserRole.ADMIN) {
            throw new ForbiddenException('Bạn không có quyền cập nhật hồ sơ ứng viên');
        }

        return this.update(candidateId, data);
    }

    async removeForUser(
        candidateId: number,
        userId: number,
        role: UserRole,
    ): Promise<void> {
        if (role === UserRole.CANDIDATE) {
            await this.findOneForUser(candidateId, userId, role);
        } else if (role !== UserRole.ADMIN) {
            throw new ForbiddenException('Bạn không có quyền xóa hồ sơ ứng viên');
        }

        return this.remove(candidateId);
    }
}