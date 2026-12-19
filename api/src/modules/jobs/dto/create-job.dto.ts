import { OmitType } from "@nestjs/swagger";
import { JobDTO } from "./job.dto.js";


export class CreateJobDTO extends OmitType(JobDTO, [
    'id', 
    'createdAt', 
    'modifiedAt', 
    'active',
    'companyId',
] as const) {}