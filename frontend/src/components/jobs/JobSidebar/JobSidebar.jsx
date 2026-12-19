import clsx from 'clsx'
import styles from './JobSidebar.module.css'

function JobSidebar({ workType, setWorkType, workTypes }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarCard}>
        <div className={styles.sidebarHeading}>
          <span className={styles.sidebarIcon} aria-hidden="true"><i className="fa-solid fa-sliders" /></span>
          <div>
            <h3>Bộ lọc nhanh</h3>
            <p>Tìm cơ hội phù hợp hơn</p>
          </div>
        </div>

        <label className={styles.filterLabel} htmlFor="work-type-filter">Hình thức làm việc</label>
        <select
          className={styles.filterSelect}
          id="work-type-filter"
          value={workType}
          onChange={(event) => setWorkType(event.target.value)}
        >
          <option value="all">Tất cả hình thức</option>
          {workTypes.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>

        <div className={styles.filterNote}>
          <span className={styles.filterNoteIcon} aria-hidden="true"><i className="fa-solid fa-star" /></span>
          <p>Hồ sơ nổi bật giúp bạn được nhà tuyển dụng chú ý nhiều hơn.</p>
        </div>
        <button className={clsx('button', 'button-profile')} type="button">Hoàn thiện hồ sơ</button>
      </div>

      <div className={styles.sidebarPromo} id="career-tips">
        <span className={styles.promoSparkle} aria-hidden="true"><i className="fa-solid fa-star" /></span>
        <p className={styles.promoLabel}>MẸO TÌM VIỆC</p>
        <h3>Một hồ sơ tốt mở ra nhiều cơ hội</h3>
        <p className={styles.promoCopy}>Cập nhật kỹ năng và kinh nghiệm để nhà tuyển dụng hiểu hơn về bạn.</p>
      </div>
    </aside>
  )
}

export default JobSidebar
