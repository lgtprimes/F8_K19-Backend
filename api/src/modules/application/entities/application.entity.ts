import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity } from "../../common/base.entity.js";
import { CandidateEntity } from "../../candidates/entities/candidate.entity.js";
import { JobEntity } from "../../jobs/entities/job.entity.js";

export enum ApplicationStatus {
    PENDING = 'PENDING',            // Mới nộp, chờ duyệt
    APPROVED = 'APPROVED',          // Được chấp thuận
    REJECTED = 'REJECTED',          // Từ chối
}

@Entity('applications')
@Index(['candidateId', 'jobId'], { unique: true })
export class ApplicationEntity extends BaseEntity {
    @Column({ name: 'candidate_id' })
    candidateId: number;

    @Column({ name: 'job_id' })
    jobId: number;

    // Snapshot thông tin CV lúc nộp (URL file PDF lưu trên S3 / Cloudinary / local storage)
    @Column({ name: 'cv_url', type: 'varchar', nullable: true })
    cvUrl: string | null;

    @Column({ type: 'text', nullable: true, name: 'cover_letter' })
    coverLetter?: string;

    @Column({
        type: 'enum',
        enum: ApplicationStatus,
        default: ApplicationStatus.PENDING
    })
    status: ApplicationStatus;

    @Column({ type: 'text', nullable: true, name: 'note' })
    note?: string; // Ghi chú nội bộ của Nhà tuyển dụng

    // Quan Hệ
    @ManyToOne(() => CandidateEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'candidate_id'})
    candidate: CandidateEntity

    @ManyToOne(() => JobEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'job_id' })
    job: JobEntity;
}