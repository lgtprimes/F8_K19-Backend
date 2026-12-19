import { OmitType } from "@nestjs/swagger";
import { CategoryDTO } from "./category.dto.js";

export class CreateCategoryDTO extends OmitType(CategoryDTO, [
    "id",
    "createdAt",
    "modifiedAt",
    "active",
] as const) {}
