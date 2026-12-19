import { PartialType } from "@nestjs/swagger";
import { CreateCompanyDTO } from "./create-company.dto.js";



export class UpdateCompanyDTO extends PartialType(CreateCompanyDTO) {}