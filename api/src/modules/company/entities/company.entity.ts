import { Column, Entity, ForeignKey } from "typeorm";
import { Expose } from "class-transformer";
import { BaseEntity } from "../../common/base.entity.js";
import { UserEntity } from "../../users/entities/user.entity.js";



@Entity('company')
export class CompanyEntity extends BaseEntity {
    @ForeignKey(() => UserEntity, {
        name: 'FK_company_user',
        onDelete: 'SET NULL',
    })
    @Column({ name: 'user_id', type: 'int', nullable: true, unique: true })
    userId: number | null;

    @Column({ name: 'tax_code', type: 'varchar', length: 50, unique: true, nullable: true })
    tax: string;

    @Column({ name: 'name', type: 'varchar', length: 255 })
    name: string;

    @Column({ name: 'name_eng', type: 'varchar', length: 255, nullable: true })
    nameEng: string;

    @Column({ name: 'description', type: 'text', nullable: true })
    description: string;

    @Column({ name: 'email', type: 'varchar', length: 255, unique: true, nullable: true })
    email: string;

    @Column({ name: 'phone', type: 'varchar', length: 50, nullable: true })
    phone: string;

    @Column({ name: 'website', type: 'varchar', length: 255, nullable: true })
    website: string;

    @Column({ name: 'rate', type: 'decimal', precision: 3, scale: 2, default: 0 })
    rate: number;
}