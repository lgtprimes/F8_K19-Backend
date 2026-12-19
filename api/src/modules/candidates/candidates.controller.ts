import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards, UseInterceptors } from "@nestjs/common";
import type { Request } from "express";
import { CandidateDTO, CreateCandidateDto, UpdateCandidateDto } from "./dto/index.js";
import { CandidateService } from "./candidates.service.js";
import { ApiBearerAuth, ApiResponse } from "@nestjs/swagger";
import { TransformInterceptor } from "../common/interceptors/transform.interceptor.js";
import { UserRole } from "../users/entities/user.entity.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";

type AuthenticatedRequest = Request & {
    user: { sub: number; role: UserRole };
};

@UseInterceptors(TransformInterceptor)
@Controller('candidates')
export class CandidateController {
    constructor(private candidateService: CandidateService ) {}

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CANDIDATE)
    @Post()
    @ApiResponse({ 
        status: 201,
        description: 'Tạo ứng viên thành công',
        type: CandidateDTO
        
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Dữ liệu đầu vào không hợp lệ' 
    })
    async create(
        @Req() req: AuthenticatedRequest,
        @Body() candidate: CreateCandidateDto,
    ): Promise<CandidateDTO> {
        const newCandidate = await this.candidateService.createForUser(
            req.user.sub,
            candidate,
        );

        return CandidateDTO.fromPlain(newCandidate);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @Get()
    @ApiResponse({ 
        status: 200, 
        description: 'Lấy danh sách ứng viên thành công', 
        type: [CandidateDTO] 
    })
    async GetList() {
        const candidates = await this.candidateService.getList();
        return CandidateDTO.fromPlainArray(candidates);
    }


    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CANDIDATE, UserRole.COMPANY, UserRole.ADMIN)
    @Get(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Lấy ứng viên thành công', 
        type: CandidateDTO 
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Lấy ứng viên thất bại' 
    })
    async findOne(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ): Promise<CandidateDTO> {
        const candidate = await this.candidateService.findOneForUser(
            id,
            req.user.sub,
            req.user.role,
        );
        return CandidateDTO.fromPlain(candidate);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CANDIDATE, UserRole.ADMIN)
    @Put(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Cập nhật ứng viên thành công', 
        type: CandidateDTO 
    })
    @ApiResponse({ 
        status: 400, 
        description: 'Dữ liệu không hợp lệ' 
    })
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
        @Body() updateData: UpdateCandidateDto,
    ): Promise<CandidateDTO> {
        const updatedCandidate = await this.candidateService.updateForUser(
            id,
            req.user.sub,
            req.user.role,
            updateData,
        );
        return CandidateDTO.fromPlain(updatedCandidate);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CANDIDATE, UserRole.ADMIN)
    @Delete(':id')
    @ApiResponse({ 
        status: 200, 
        description: 'Xóa ứng viên thành công',  
    })
    @ApiResponse({ 
        status: 404, 
        description: 'Không tìm thấy ứng viên để xóa' 
    })
    async delete(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ): Promise<void> {
        await this.candidateService.removeForUser(
            id,
            req.user.sub,
            req.user.role,
        );
    }
}