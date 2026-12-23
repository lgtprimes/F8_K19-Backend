import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from "../users/users.service.js";
import { JwtService } from "@nestjs/jwt";
import { RegisterDto } from "./dto/register.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { UserEntity, UserRole } from "../users/entities/user.entity.js";
import * as bcrypt from 'bcrypt';
import { DataSource } from "typeorm";
import { CandidateEntity } from "../candidates/entities/candidate.entity.js";


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly dataSource: DataSource,
    ) {}

    async register(dto: RegisterDto) {
        const candidateName = dto.name?.trim();
        if (!candidateName) {
            throw new BadRequestException('Họ tên không được để trống');
        }

        const password = await bcrypt.hash(dto.password, 10);

        return this.dataSource.transaction(async (manager) => {
            const userRepository = manager.getRepository(UserEntity);
            const existingUser = await userRepository.findOneBy({ email: dto.email });
            if (existingUser) {
                throw new BadRequestException('Email đã tồn tại');
            }

            const user = await userRepository.save({
                email: dto.email,
                password,
                role: UserRole.CANDIDATE,
            });

            const candidateRepository = manager.getRepository(CandidateEntity);
            await candidateRepository.save({
                userId: user.id,
                name: candidateName,
                email: user.email,
            });

            return {
                id: user.id,
                email: user.email,
                role: user.role,
            };
        });
    }

    async registerCompany(dto: RegisterDto) {
        return this.createAccount(dto, UserRole.COMPANY);
    }

    private async createAccount(dto: RegisterDto, role: UserRole) {
        const existingUser = await this.usersService.findByEmail(dto.email);
        if (existingUser) {
            throw new BadRequestException('Email đã tồn tại');
        }

        const password = await bcrypt.hash(dto.password, 10);
        const user = await this.usersService.create({
            email: dto.email,
            password,
            role,
        });

        return {
            id: user.id,
            email: user.email,
            role: user.role,
        };
    }

    async login(dto: LoginDto) {
        const user = await this.usersService.findByEmail(dto.email);
        if (!user) {
            throw new UnauthorizedException('Sai email hoặc mật khẩu');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Sai email hoặc mật khẩu');
        }

        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        return {
            accessToken: await this.jwtService.signAsync(payload),
        };
    }

}