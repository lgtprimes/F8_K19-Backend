import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CandidateModule } from './modules/candidates/candidates.module.js';
import { JobsModule } from './modules/jobs/jobs.module.js';
import { ApplicationModule } from './modules/application/application.module.js';

import { CandidateEntity } from './modules/candidates/entities/candidate.entity.js';
import { JobEntity } from './modules/jobs/entities/job.entity.js';
import { ApplicationEntity } from './modules/application/entities/application.entity.js';
import { CompanyEntity } from './modules/company/entities/company.entity.js';
import { CompanyModule } from './modules/company/company.module.js';
import { ProvinceModule } from './modules/province/province.module.js';
import { ProvinceEntity } from './modules/province/entities/province.entity.js';
import { WardEntity } from './modules/ward/entities/ward.entity.js';
import { WardModule } from './modules/ward/ward.module.js';
import { UserEntity } from './modules/users/entities/user.entity.js';
import { UsersModule } from './modules/users/users.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { CategoryEntity } from './modules/categories/entities/category.entity.js';

/**
 * Module gốc của ứng dụng
 * Nhiệm vụ chính: Đóng vai trò là trung tâm cấu trúc và quản lý.
 * Chức năng: Sử dụng decorator @Module() để khai báo và liên kết các Controller (điều hướng) và Service (xử lý logic) lại với nhau thành một khối thống nhất.
 */

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'db',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'default',
      entities: [
        CandidateEntity, 
        JobEntity, 
        ApplicationEntity, 
        CompanyEntity, 
        ProvinceEntity,
        WardEntity,
        UserEntity,
        CategoryEntity,
      ],
      synchronize: true
    }),
    CandidateModule,
    JobsModule,
    ApplicationModule,
    CompanyModule,
    ProvinceModule,
    WardModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}


