import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { BaseService } from "../common/base.service.js";
import { CreateCategoryDTO } from "./dto/create-category.dto.js";
import { UpdateCategoryDTO } from "./dto/update-category.dto.js";
import { CategoryEntity } from "./entities/category.entity.js";

@Injectable()
export class CategoriesService extends BaseService<CategoryEntity> {
    constructor(
        @InjectRepository(CategoryEntity)
        private readonly categoryRepository: Repository<CategoryEntity>,
    ) {
        super(categoryRepository);
    }

    async getActiveList(): Promise<CategoryEntity[]> {
        return this.categoryRepository.find({
            where: { active: true, deletedAt: IsNull() },
            order: { id: "ASC" },
        });
    }

    async createCategory(data: CreateCategoryDTO): Promise<CategoryEntity> {
        await this.validateParent(data.parentId);
        return this.create(data);
    }

    async updateCategory(
        id: number,
        data: UpdateCategoryDTO,
    ): Promise<CategoryEntity> {
        if (data.parentId !== undefined) {
            const category = await this.getOne(id);
            await this.validateParent(data.parentId, id);

            if (data.parentId !== null && category.parentId === null) {
                const childCount = await this.categoryRepository.count({
                    where: { parentId: id, deletedAt: IsNull() },
                });

                if (childCount > 0) {
                    throw new BadRequestException(
                        "Không thể chuyển danh mục cha thành danh mục con khi đang có danh mục con",
                    );
                }
            }
        }

        return this.update(id, data);
    }

    private async validateParent(
        parentId: number | null | undefined,
        categoryId?: number,
    ): Promise<void> {
        if (parentId == null) {
            return;
        }

        if (parentId === categoryId) {
            throw new BadRequestException(
                "Danh mục không thể là cha của chính nó",
            );
        }

        const parent = await this.categoryRepository.findOne({
            where: { id: parentId, active: true, deletedAt: IsNull() },
        });

        if (!parent) {
            throw new BadRequestException(
                "Danh mục cha không tồn tại hoặc không hoạt động",
            );
        }

        if (parent.parentId !== null) {
            throw new BadRequestException(
                "Danh mục chỉ được lồng tối đa 2 cấp",
            );
        }
    }
}
