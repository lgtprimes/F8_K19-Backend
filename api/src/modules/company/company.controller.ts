import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, Req, UseGuards, UseInterceptors } from "@nestjs/common";
import type { Request } from "express";
import { TransformInterceptor } from "../common/interceptors/transform.interceptor.js";
import { CompanyService } from "./company.service.js";
import { ApiBearerAuth, ApiResponse } from "@nestjs/swagger";
import { CompanyDTO, CreateCompanyDTO, UpdateCompanyDTO } from './dto/index.js'
import { UserRole } from "../users/entities/user.entity.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";
import { PublicCompanyDTO } from "./dto/public-company.dto.js";

type AuthenticatedRequest = Request & {
    user: { sub: number; role: UserRole };
};

@UseInterceptors(TransformInterceptor)
@Controller(['company', 'companies'])
export class CompanyController {
    constructor(private companyService: CompanyService) {}

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY)
    @Post()
    @ApiResponse({ 
        status: 201,
        description: 'Tạo công ty thành công',
        type: CompanyDTO
        
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Dữ liệu đầu vào không hợp lệ' 
    })
    async create(
        @Req() req: AuthenticatedRequest,
        @Body() company: CreateCompanyDTO,
    ): Promise<CompanyDTO> {
        const newCompany = await this.companyService.createForUser(
            req.user.sub,
            company,
        );

        return CompanyDTO.fromPlain(newCompany);
    }

    @Get()
    @ApiResponse({ 
        status: 200, 
        description: 'Lấy danh sách công ty thành công', 
        type: [PublicCompanyDTO]
    })
    async findAll(
        @Query('keyword') keyword?: string,
        @Query('hiringOnly') hiringOnly?: string,
    ): Promise<PublicCompanyDTO[]> {
        return this.companyService.getPublicList(keyword, hiringOnly === 'true');
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY)
    @Get('me')
    @ApiResponse({
        status: 200,
        description: 'Lấy hồ sơ công ty của tài khoản hiện tại thành công',
        type: CompanyDTO,
    })
    @ApiResponse({
        status: 404,
        description: 'Tài khoản chưa có hồ sơ công ty',
    })
    async findMe(@Req() req: AuthenticatedRequest): Promise<CompanyDTO> {
        const company = await this.companyService.getForUser(req.user.sub);
        return CompanyDTO.fromPlain(company);
    }

    @Get(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Lấy công ty thành công', 
        type: PublicCompanyDTO
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Lấy công ty thất bại' 
    })
    async findOne(@Param('id', ParseIntPipe) id: number): Promise<PublicCompanyDTO> {
        return this.companyService.getPublicById(id);
    }


    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY, UserRole.ADMIN)
    @Put(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Cập nhật công ty thành công', 
        type: CompanyDTO 
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Dữ liệu không hợp lệ' 
    })
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
        @Body() updateData: UpdateCompanyDTO,
    ): Promise<CompanyDTO> {
        const updatedCompany = await this.companyService.updateForUser(
            id,
            req.user.sub,
            req.user.role,
            updateData,
        );
        return CompanyDTO.fromPlain(updatedCompany);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.COMPANY, UserRole.ADMIN)
    @Delete(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Xóa công ty thành công',  
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Không tìm thấy công ty để xóa' 
    })
    async delete(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ): Promise<void> {
        await this.companyService.removeForUser(
            id,
            req.user.sub,
            req.user.role,
        );
    }
}