import clsx from 'clsx'
import { getPaginationItems } from '../../../utils/pagination.js'
import styles from './Pagination.module.css'

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  disabled = false,
}) {
  if (totalPages <= 1) return null

  const pageItems = getPaginationItems(currentPage, totalPages)

  function changePage(pageNumber) {
    if (disabled) return
    if (pageNumber < 1 || pageNumber > totalPages) return
    if (pageNumber === currentPage) return
    onPageChange(pageNumber)
  }

  return (
    <nav className={styles.pagination} aria-label="Phân trang danh sách việc làm">
      <button
        className={styles.navigationButton}
        type="button"
        disabled={disabled || currentPage <= 1}
        onClick={() => changePage(currentPage - 1)}
      >
        Trước
      </button>

      <div className={styles.pageNumbers}>
        {pageItems.map((pageItem, index) => {
          if (pageItem === 'ellipsis') {
            return (
              <span className={styles.ellipsis} key={`ellipsis-${index}`} aria-hidden="true">
                ...
              </span>
            )
          }

          const isCurrentPage = pageItem === currentPage
          return (
            <button
              className={clsx(styles.pageButton, isCurrentPage && styles.currentPage)}
              type="button"
              key={pageItem}
              aria-current={isCurrentPage ? 'page' : undefined}
              disabled={disabled}
              onClick={() => changePage(pageItem)}
            >
              {pageItem}
            </button>
          )
        })}
      </div>

      <button
        className={styles.navigationButton}
        type="button"
        disabled={disabled || currentPage >= totalPages}
        onClick={() => changePage(currentPage + 1)}
      >
        Sau
      </button>
    </nav>
  )
}

export default Pagination
