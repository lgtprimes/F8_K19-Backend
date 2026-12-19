const MAX_VISIBLE_PAGES = 7

export function getPaginationItems(currentPage, totalPages) {
  const pageItems = []
  if (totalPages <= 0) return pageItems

  if (totalPages <= MAX_VISIBLE_PAGES) {
    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
      pageItems.push(pageNumber)
    }
    return pageItems
  }

  let firstVisiblePage = currentPage - 1
  let lastVisiblePage = currentPage + 1

  if (currentPage <= 3) {
    lastVisiblePage = 4
  }

  if (currentPage >= totalPages - 2) {
    firstVisiblePage = totalPages - 3
  }

  pageItems.push(1)

  if (firstVisiblePage > 2) {
    pageItems.push('ellipsis')
  }

  for (
    let pageNumber = Math.max(2, firstVisiblePage);
    pageNumber <= Math.min(totalPages - 1, lastVisiblePage);
    pageNumber += 1
  ) {
    pageItems.push(pageNumber)
  }

  if (lastVisiblePage < totalPages - 1) {
    pageItems.push('ellipsis')
  }

  pageItems.push(totalPages)
  return pageItems
}
