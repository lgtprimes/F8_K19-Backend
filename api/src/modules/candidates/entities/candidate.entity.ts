import { Column, Entity, ForeignKey } from "typeorm";
import { BaseEntity } from "../../common/base.entity.js";
import { UserEntity } from "../../users/entities/user.entity.js";

@Entity('candidate')
export class CandidateEntity extends BaseEntity {
    @ForeignKey(() => UserEntity, {
        name: 'FK_candidate_user',
        onDelete: 'SET NULL',
    })
    @Column({ name: 'user_id', type: 'int', nullable: true, unique: true })
    userId: number | null;

    @Column({ type: 'text', nullable: false })
    name: string;

    @Column({ type: 'text', nullable: true })
    phone: string | null;

    @Column({ type: 'text', nullable: true, unique: true })
    email: string | null;

    @Column({ type: 'text', nullable: true })
    gender: string | null; // Có thể mở rộng thành Enum (nếu cần)

    @Column({ type: 'int', nullable: true })
    province_id: number | null;

    @Column({ type: 'int', nullable: true })
    ward_id: number | null;

    @Column({ type: 'text', nullable: true, name: 'address_detail' })
    address_detail: string | null;
}

