import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { BaseDTO } from "../../common/base.dto.js";

export class CategoryDTO extends BaseDTO {
    @Expose()
    @ApiProperty({ example: "Công nghệ thông tin", description: "Tên danh mục" })
    @IsString()
    @IsNotEmpty()
    name: string;

    @Expose()
    @ApiPropertyOptional({
        example: 1,
        description: "ID danh mục cha",
        nullable: true,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    parentId?: number | null;
}
