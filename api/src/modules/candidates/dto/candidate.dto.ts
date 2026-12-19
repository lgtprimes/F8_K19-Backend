import { BaseDTO } from "../../common/base.dto.js";
import { Expose } from 'class-transformer';
import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, Matches } from "class-validator";

export class CandidateDTO extends BaseDTO {

    @Expose()
    @IsNotEmpty({ message: 'Họ tên không được để trống' })
    @IsString({ message: 'Họ tên phải là chuỗi ký tự' })
    name: string;

    @Expose()
    @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
    @Matches(/^[0-9]{10,11}$/, { message: 'Số điện thoại phải từ 10-11 chữ số' })
    phone: string;

    @Expose()
    @IsNotEmpty({ message: 'Email không được để trống' })
    @IsEmail({}, { message: 'Email không đúng định dạng' })
    email: string;

    @Expose()
    @IsOptional()
    @IsString()
    gender: string;

    @Expose()
    @IsNotEmpty({ message: 'Province ID không được để trống' })
    @IsInt({ message: 'Province ID phải là số nguyên' })
    province_id: number;

    @Expose()
    @IsNotEmpty({ message: 'Ward ID không được để trống' })
    @IsInt({ message: 'Ward ID phải là số nguyên' })
    ward_id: number;

    @Expose()
    @IsOptional()
    @IsString()
    address_detail: string;
}