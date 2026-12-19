import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/base.entity.js';

@Entity('province')
export class ProvinceEntity extends BaseEntity {
    @Column({
        type: 'varchar',
        length: 100,
    })
    name: string;

    @Column({
        type: 'varchar',
        length: 10,
        unique: true,
        nullable: true
    })
    code: string | null;
}