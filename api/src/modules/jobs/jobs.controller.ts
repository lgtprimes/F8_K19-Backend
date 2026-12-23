import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Query, Req, UseGuards, UseInterceptors } from "@nestjs/common";
import type { Request } from "express";
import { TransformInterceptor } from "../common/interceptors/transform.interceptor.js";
import type { PaginationMeta } from "../common/pagination.js";
import { JobService } from "./jobs.service.js";
import { ApiBearerAuth, ApiResponse } from "@nestjs/swagger";
import { UserRole } from "../users/entities/user.entity.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";

import { 
    JobDTO, 
    CreateJobDTO, 
    UpdateJobDTO,
    UpdateJobStatusDTO,
} from './dto/index.js'

type AuthenticatedRequest = Request & {
    user: { sub: number; role: UserRole };
};

@Controller('jobs')
export class JobsController {
    constructor(private readonly jobService: JobService) {}

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY)
    @UseInterceptors(TransformInterceptor)
    @Post()
    @ApiResponse({ 
        status: 201,
        description: 'Tạo job thành công',
        type: JobDTO
        
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Dữ liệu đầu vào không hợp lệ' 
    })
    async create(
        @Req() req: AuthenticatedRequest,
        @Body() createJobDto: CreateJobDTO,
    ): Promise<JobDTO> {
        const newJob = await this.jobService.createForCompany(
            req.user.sub,
            createJobDto,
        );

        return JobDTO.fromPlain(newJob);
    }

    @Get()
    @UseInterceptors(TransformInterceptor)
    @ApiResponse({
        status: 200,
        description: 'Lấy danh sách việc làm và thông tin phân trang thành công',
    })
    async findAll(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('keyword') keyword?: string,
        @Query('workType') workType?: string,
        @Query('companyId') companyId?: string,
    ): Promise<{ items: JobDTO[]; workTypes: string[]; pagination: PaginationMeta }> {
        const result = await this.jobService.getPaginatedListWithRelations({
            page,
            limit,
            keyword,
            workType,
            companyId,
        });

        return {
            items: JobDTO.fromPlainArray(result.items),
            workTypes: result.workTypes,
            pagination: result.pagination,
        };
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY)
    @UseInterceptors(TransformInterceptor)
    @Get('me')
    @ApiResponse({
        status: 200,
        description: 'Lấy danh sách tin tuyển dụng của công ty hiện tại thành công',
        type: [JobDTO],
    })
    @ApiResponse({ status: 403, description: 'Tài khoản chưa có hồ sơ công ty' })
    async findMine(@Req() req: AuthenticatedRequest): Promise<JobDTO[]> {
        const jobs = await this.jobService.getForCompany(req.user.sub);
        return JobDTO.fromPlainArray(jobs);
    }

    @Get(':id/related')
    @UseInterceptors(TransformInterceptor)
    @ApiResponse({
        status: 200,
        description: 'Lấy danh sách việc làm liên quan thành công',
    })
    async findRelated(@Param('id', ParseIntPipe) id: number) {
        const result = await this.jobService.getRelatedJobs(id);
        return {
            items: JobDTO.fromPlainArray(result.items),
            matchType: result.matchType,
        };
    }

    @Get(':id')
    @UseInterceptors(TransformInterceptor)
    @ApiResponse({ 
        status: 200, 
        description: 'Lấy job thành công', 
        type: JobDTO 
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Lấy job thất bại' 
    })
    async findOne(@Param('id', ParseIntPipe) id: number): Promise<JobDTO> {
        const job = await this.jobService.getOneWithRelations(id);
        return JobDTO.fromPlain(job);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY, UserRole.ADMIN)
    @UseInterceptors(TransformInterceptor)
    @Patch(':id/status')
    @ApiResponse({
        status: 200,
        description: 'Cập nhật trạng thái tin tuyển dụng thành công',
        type: JobDTO,
    })
    @ApiResponse({ status: 400, description: 'Dữ liệu đầu vào không hợp lệ' })
    @ApiResponse({ status: 404, description: 'Không tìm thấy tin hoặc không có quyền truy cập' })
    async updateStatus(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
        @Body() status: UpdateJobStatusDTO,
    ): Promise<JobDTO> {
        const updatedJob = await this.jobService.updateStatusForUser(
            id,
            req.user.sub,
            req.user.role,
            status,
        );
        return JobDTO.fromPlain(updatedJob);
    }


    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY, UserRole.ADMIN)
    @UseInterceptors(TransformInterceptor)
    @Put(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Cập nhật job thành công', 
        type: JobDTO 
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Dữ liệu không hợp lệ' 
    })
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
        @Body() updateData: UpdateJobDTO,
    ): Promise<JobDTO> {
        const updatedJob = await this.jobService.updateForUser(
            id,
            req.user.sub,
            req.user.role,
            updateData,
        );
        return JobDTO.fromPlain(updatedJob);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY, UserRole.ADMIN)
    @UseInterceptors(TransformInterceptor)
    @Delete(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Xóa Job thành công',  
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Không tìm thấy Job để xóa' 
    })
    async delete(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ): Promise<void> {
        await this.jobService.removeForUser(
            id,
            req.user.sub,
            req.user.role,
        );
    }

}