import { PartialType } from "@nestjs/swagger";
import { CreateJobDTO } from "./create-job.dto.js";



export class UpdateJobDTO extends PartialType(CreateJobDTO) {}