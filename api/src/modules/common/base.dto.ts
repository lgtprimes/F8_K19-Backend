import { ApiProperty } from '@nestjs/swagger';
import {
    ClassConstructor,
    Expose,
    plainToInstance,
    Transform,
    Type,
} from 'class-transformer';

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

    static fromPlain<T, V>(this: ClassConstructor<T>, obj: V): T {
        return plainToInstance(this, obj, {
            excludeExtraneousValues: true,
        });
    }

    static fromPlainArray<T, V>(this: ClassConstructor<T>, objs: V[]): T[] {
        return plainToInstance(this, objs, {
            excludeExtraneousValues: true,
        });
    }

}
