import { Column, Entity, ForeignKey } from "typeorm";
import { BaseEntity } from "../../common/base.entity.js";
import { CategoryEntity } from "../../categories/entities/category.entity.js";
import { CompanyEntity } from "../../company/entities/company.entity.js";


@Entity('jobs')
export class JobEntity extends BaseEntity {
    @ForeignKey(() => CategoryEntity, {
        name: 'FK_jobs_category',
        onDelete: 'RESTRICT',
    })
    @Column({name: 'category_id', type: 'int'})
    categoryId: number;

    @ForeignKey(() => CompanyEntity, {
        name: 'FK_jobs_company',
        onDelete: 'RESTRICT',
    })
    @Column({ name: 'company_id', type: 'bigint' })
    companyId: number;

    @Column({ type: 'text' })
    title: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ type: 'text', nullable: true })
    requirement: string;

    @Column({ type: 'text', nullable: true })
    benefit: string;

    @Column({ type: 'int', nullable: true })
    experience: number;

    @Column({ name: 'due_date', type: 'date', nullable: true })
    dueDate: Date;

    @Column({ type: 'int', nullable: true })
    quantity: number;

    @Column({ name: 'min_salary', type: 'int', nullable: true })
    minSalary: number;

    @Column({ name: 'max_salary', type: 'int', nullable: true })
    maxSalary: number;

    @Column({ type: 'text', nullable: true })
    qualification: string;

    @Column({ name: 'work_type', type: 'text', nullable: true })
    workType: string;

    @Column({ name: 'working_time', type: 'text', nullable: true })
    workingTime: string;

    category?: CategoryEntity;

    company?: CompanyEntity;
}