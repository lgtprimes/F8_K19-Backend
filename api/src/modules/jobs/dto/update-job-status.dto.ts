import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean } from "class-validator";

export class UpdateJobStatusDTO {
    @ApiProperty({ description: 'Trạng thái hiển thị của tin tuyển dụng' })
    @IsBoolean()
    active: boolean;
}
