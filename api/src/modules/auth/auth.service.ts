import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from "../users/users.service.js";
import { JwtService } from "@nestjs/jwt";
import { RegisterDto } from "./dto/register.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { UserRole } from "../users/entities/user.entity.js";
import * as bcrypt from 'bcrypt';


@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) {}

    async register(dto: RegisterDto) {
        return this.createAccount(dto, UserRole.CANDIDATE);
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