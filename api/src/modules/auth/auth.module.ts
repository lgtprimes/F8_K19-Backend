import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RegisterDto } from "./dto/register.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { AuthService } from "./auth.service.js";
import { UsersService } from "../users/users.service.js";
import { AuthController } from "./auth.controller.js";
import { UsersModule } from "../users/users.module.js";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";



@Module({
    imports: [
        UsersModule,
        JwtModule.registerAsync({
            global: true,
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const secret = configService.get<string>('JWT_SECRET')?.trim();
                if (!secret) {
                    throw new Error('Thiếu cấu hình bắt buộc JWT_SECRET trong biến môi trường');
                }

                return {
                    secret,
                    signOptions: { expiresIn: '1d' },
                };
            },
        })
    ],
    providers: [AuthService],
    controllers: [AuthController]
})
export class AuthModule {}