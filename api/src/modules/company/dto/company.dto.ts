import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsNotEmpty, MaxLength, IsOptional, IsEmail } from "class-validator";
import { BaseDTO } from "../../common/base.dto.js";
import { Expose } from "class-transformer";



export class CompanyDTO extends BaseDTO {
    @Expose()
    @ApiProperty({ example: '0312345678', description: 'Mã số thuế công ty' })
    @IsString()
    @IsNotEmpty({ message: 'Mã số thuế không được để trống' })
    @MaxLength(50)
    tax: string;

    @Expose()
    @ApiProperty({ example: 'Công ty Cổ phần Công nghệ ABC', description: 'Tên công ty' })
    @IsString()
    @IsNotEmpty({ message: 'Tên công ty không được để trống' })
    @MaxLength(255)
    name: string;

    @Expose()
    @ApiPropertyOptional({ example: 'ABC Technology JSC', description: 'Tên tiếng Anh' })
    @IsString()
    @IsOptional()
    @MaxLength(255)
    nameEng?: string;

    @Expose()
    @ApiPropertyOptional({ example: 'Chuyên cung cấp giải pháp phần mềm', description: 'Mô tả công ty' })
    @IsString()
    @IsOptional()
    description?: string;

    @Expose()
    @ApiProperty({ example: 'contact@abccorp.com', description: 'Email liên hệ công ty' })
    @IsEmail({}, { message: 'Email không đúng định dạng' })
    @IsNotEmpty({ message: 'Email không được để trống' })
    email: string;

    @Expose()
    @ApiPropertyOptional({ example: '0901234567', description: 'Số điện thoại' })
    @IsString()
    @IsOptional()
    @MaxLength(50)
    phone?: string;

    @Expose()
    @ApiPropertyOptional({ example: 'https://abccorp.com', description: 'Website công ty' })
    @IsString()
    @IsOptional()
    website?: string;
}