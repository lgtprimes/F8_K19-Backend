import { OmitType } from "@nestjs/swagger";
import { CompanyDTO } from "./company.dto.js";



export class CreateCompanyDTO extends OmitType(CompanyDTO, [
    'id', 
    'createdAt', 
    'modifiedAt', 
    'active',
] as const) {}