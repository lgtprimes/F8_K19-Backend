import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/base.entity.js';

@Entity('ward')
export class WardEntity extends BaseEntity {

    @Column({
        type: 'varchar',
        length: 100,
    })
    name: string;

    @Column({
        type: 'varchar',
        length: 50,
    })
    prefix: string;

    @Column({
        type: 'varchar',
        length: 10,
        unique: true,
    })
    code: string;

    @Column({
        name: 'province_id',
        type: 'int',
    })
    provinceId: number;
}