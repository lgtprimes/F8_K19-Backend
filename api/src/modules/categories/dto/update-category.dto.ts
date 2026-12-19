import { PartialType } from "@nestjs/swagger";
import { CreateCategoryDTO } from "./create-category.dto.js";

export class UpdateCategoryDTO extends PartialType(CreateCategoryDTO) {}
