import { PartialType } from '@nestjs/swagger';
import { CreateCandidateDto } from './create-candidate.dto.js';

// PartialType sẽ tự động lấy tất cả các trường từ CreateCandidateDto 
// và biến chúng thành tùy chọn (optional), đồng thời tự động gắn thêm các quy tắc validate nếu có.
export class UpdateCandidateDto extends PartialType(CreateCandidateDto) {}