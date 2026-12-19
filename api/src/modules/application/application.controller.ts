import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards, UseInterceptors } from "@nestjs/common";
import type { Request } from "express";
import { ApplicationService } from "./application.service.js";
import { TransformInterceptor } from "../common/interceptors/transform.interceptor.js";
import { ApiBearerAuth, ApiResponse } from "@nestjs/swagger";
import { ApplicationDTO } from "./dto/application.dto.js";
import { CreateApplicationDTO } from "./dto/create-application.dto.js";
import { UpdateApplicationDTO } from "./dto/update-application.dto.js";
import { UserRole } from "../users/entities/user.entity.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";

type AuthenticatedRequest = Request & {
    user: { sub: number; role: UserRole };
};

@UseInterceptors(TransformInterceptor)
@Controller('application')
export class ApplicationController {
    constructor(private applicationService: ApplicationService) {}

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CANDIDATE)
    @Post()
    @ApiResponse({ 
        status: 201,
        description: 'Tạo application thành công',
        type: ApplicationDTO
        
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Dữ liệu đầu vào không hợp lệ' 
    })
    async create(
        @Req() req: AuthenticatedRequest,
        @Body() application: CreateApplicationDTO,
    ): Promise<ApplicationDTO> {
        const newApplication = await this.applicationService.createForCandidate(
            req.user.sub,
            application,
        );

        return ApplicationDTO.fromPlain(newApplication);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CANDIDATE, UserRole.COMPANY, UserRole.ADMIN)
    @Get()
    @ApiResponse({ 
        status: 200, 
        description: 'Lấy danh sách Application thành công', 
        type: [ApplicationDTO] 
    })
    async findAll(@Req() req: AuthenticatedRequest) {
        const applications = await this.applicationService.findAllForUser(
            req.user.sub,
            req.user.role,
        );
        return ApplicationDTO.fromPlainArray(applications);
    }


    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CANDIDATE, UserRole.COMPANY, UserRole.ADMIN)
    @Get(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Lấy application thành công', 
        type: ApplicationDTO 
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Lấy application thất bại' 
    })
    async findOne(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ): Promise<ApplicationDTO> {
        const application = await this.applicationService.findOneForUser(
            id,
            req.user.sub,
            req.user.role,
        );
        return ApplicationDTO.fromPlain(application);
    }


    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY, UserRole.ADMIN)
    @Put(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Cập nhật application thành công', 
        type: ApplicationDTO 
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Dữ liệu không hợp lệ' 
    })
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
        @Body() updateData: UpdateApplicationDTO,
    ): Promise<ApplicationDTO> {
        const updatedApplication = await this.applicationService.updateForCompany(
            id,
            req.user.sub,
            req.user.role,
            updateData,
        );
        return ApplicationDTO.fromPlain(updatedApplication);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CANDIDATE, UserRole.ADMIN)
    @Delete(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Xóa application thành công',  
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Không tìm thấy application để xóa' 
    })
    async delete(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ): Promise<void> {
        await this.applicationService.removeForCandidate(
            id,
            req.user.sub,
            req.user.role,
        );
    }

}