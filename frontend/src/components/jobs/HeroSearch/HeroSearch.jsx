import clsx from 'clsx'
import styles from './HeroSearch.module.css'

function HeroSearch({ keyword, setKeyword, workType, setWorkType, workTypes }) {
  return (
    <section className={styles.hero}>
      <div className={clsx(styles.heroDecoration, styles.heroDecorationOne)} aria-hidden="true" />
      <div className={clsx(styles.heroDecoration, styles.heroDecorationTwo)} aria-hidden="true" />
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}><span className={styles.eyebrowDot} /> CƠ HỘI MỚI ĐANG CHỜ BẠN</span>
          <h1>Tìm công việc phù hợp,<br /><span>bắt đầu hành trình mới</span></h1>
          <p>Khám phá cơ hội nghề nghiệp và tìm công việc tiếp theo của bạn.</p>
        </div>

        <form className={styles.searchPanel} onSubmit={(event) => event.preventDefault()}>
          <label className={styles.searchField}>
            <span className={styles.fieldIcon} aria-hidden="true"><i className="fa-solid fa-magnifying-glass" /></span>
            <span className="visually-hidden">Từ khóa tìm việc</span>
            <input
              type="search"
              placeholder="Chức danh, kỹ năng hoặc từ khóa"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </label>

          <span className={styles.searchDivider} aria-hidden="true" />

          <label className={clsx(styles.searchField, styles.searchSelect)}>
            <span className={clsx(styles.fieldIcon, styles.locationIcon)} aria-hidden="true"><i className="fa-solid fa-location-dot" /></span>
            <span className="visually-hidden">Hình thức làm việc</span>
            <select value={workType} onChange={(event) => setWorkType(event.target.value)}>
              <option value="all">Tất cả hình thức</option>
              {workTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>

          <button className={clsx('button', 'button-search')} type="submit">
            <span aria-hidden="true"><i className="fa-solid fa-magnifying-glass" /></span> Tìm việc
          </button>
        </form>

        <div className={styles.popularSearches}>
          <span>Từ khóa phổ biến:</span>
          {['Nhân viên kinh doanh', 'Marketing', 'Kế toán', 'IT'].map((term) => (
            <button key={term} type="button" onClick={() => setKeyword(term)}>{term}</button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HeroSearch
