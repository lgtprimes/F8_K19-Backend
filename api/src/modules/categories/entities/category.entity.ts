import { Column, Entity, ForeignKey, Index } from "typeorm";
import { BaseEntity } from "../../common/base.entity.js";

@Entity('category')
@Index('UQ_category_active_name', ['name'], {
  unique: true,
  where: '"active" = true AND "deleted_at" IS NULL',
})
export class CategoryEntity extends BaseEntity {
    @ForeignKey(() => CategoryEntity, {
        name: "FK_category_parent",
        onDelete: "SET NULL",
    })
    @Column({ name: "parent_id", type: "int", nullable: true })
    parentId: number | null;

    @Column({ type: "text" })
    name: string;
}
