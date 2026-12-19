import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, UseGuards, UseInterceptors } from "@nestjs/common";
import { ApiBearerAuth, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";
import { TransformInterceptor } from "../common/interceptors/transform.interceptor.js";
import { UserRole } from "../users/entities/user.entity.js";
import { CategoryDTO, CreateCategoryDTO, UpdateCategoryDTO } from "./dto/index.js";
import { CategoriesService } from "./categories.service.js";

@ApiTags("Categories")
@UseInterceptors(TransformInterceptor)
@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}

    @Get()
    @ApiResponse({
        status: 200,
        description: "Lấy danh sách categories thành công",
        type: [CategoryDTO],
    })
    async findAll(): Promise<CategoryDTO[]> {
        const categories = await this.categoriesService.getActiveList();
        return CategoryDTO.fromPlainArray(categories);
    }

    @Get(':id')
    @ApiResponse({
        status: 200,
        description: "Lấy category thành công",
        type: CategoryDTO,
    })
    async findOne(@Param('id', ParseIntPipe) id: number): Promise<CategoryDTO> {
        const category = await this.categoriesService.getOne(id);
        return CategoryDTO.fromPlain(category);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @Post()
    @ApiResponse({
        status: 201,
        description: "Tạo category thành công",
        type: CategoryDTO,
    })
    async create(
        @Body() createCategoryDto: CreateCategoryDTO,
    ): Promise<CategoryDTO> {
        const newCategory = await this.categoriesService.createCategory(
            createCategoryDto,
        );
        return CategoryDTO.fromPlain(newCategory);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @Put(':id')
    @ApiResponse({
        status: 200,
        description: "Cập nhật category thành công",
        type: CategoryDTO,
    })
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateData: UpdateCategoryDTO,
    ): Promise<CategoryDTO> {
        const updatedCategory = await this.categoriesService.updateCategory(
            id,
            updateData,
        );
        return CategoryDTO.fromPlain(updatedCategory);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @Delete(':id')
    @ApiResponse({
        status: 200,
        description: "Xóa category thành công",
    })
    async delete(
        @Param('id', ParseIntPipe) id: number,
    ): Promise<void> {
        await this.categoriesService.remove(id);
    }
}
