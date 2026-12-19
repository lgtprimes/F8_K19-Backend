import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString, Min } from "class-validator";

export class CreateApplicationDTO {
    @ApiProperty({ description: 'ID tin tuyển dụng', example: 10 })
    @IsInt()
    @Min(1)
    jobId: number;

    @ApiPropertyOptional({
        description: 'Thư giới thiệu',
        example: 'Tôi rất quan tâm đến vị trí này.',
    })
    @IsOptional()
    @IsString()
    coverLetter?: string;
}
