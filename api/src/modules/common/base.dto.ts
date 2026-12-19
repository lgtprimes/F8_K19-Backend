import { ApiProperty } from '@nestjs/swagger';
import { Expose, plainToInstance, Transform, Type } from 'class-transformer'

export abstract class BaseDTO {

    @Expose()
    @Transform(({ value }) => value == null ? value : Number(value))
    @ApiProperty({ readOnly: true })
    id: number;

    @Expose()
    @Type(() => Date)
    @ApiProperty({ description: 'Thời điểm tạo bản ghi' })
    createdAt: Date;

    @Expose()
    @ApiProperty({ description: 'ID của người tạo', required: false })
    createdBy?: number

    @Expose()
    @Type(() => Date)
    @ApiProperty({ description: 'Thời điểm chỉnh sửa gần nhất', required: false })
    modifiedAt?: Date;

    @Expose()
    @ApiProperty({ description: 'ID của người chỉnh sửa', required: false })
    modifiedBy?: number;

    @Expose()
    @Type(() => Date)
    @ApiProperty({ description: 'Thời điểm xóa mềm (nếu có)', required: false })
    deletedAt?: Date;

    @Expose()
    @ApiProperty({ description: 'ID của người xóa', required: false })
    deletedBy?: number;
    
    @Expose()
    @ApiProperty({ description: 'Trạng thái hoạt động' })
    active: boolean;

    static fromPlain<T>(this: new (...args: any[]) => T, obj: any): T {
        return plainToInstance(this, obj, {
            excludeExtraneousValues: true,
        });
    }

    // Hỗ trợ mảng các object:
    static fromPlainArray<T>(this: new (...args: any[]) => T, objs: any[]): T[] {
        return plainToInstance(this, objs, {
            excludeExtraneousValues: true,
        });
    }

}
