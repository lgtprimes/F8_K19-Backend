import { OmitType } from '@nestjs/swagger';
import { CandidateDTO } from './candidate.dto.js';

export class CreateCandidateDto extends OmitType(CandidateDTO, [
    'id', 
    'createdAt', 
    'modifiedAt', 
    'active',
] as const) {}