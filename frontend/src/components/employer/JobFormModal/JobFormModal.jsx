import clsx from 'clsx'
import { useId, useState } from 'react'
import Modal from '../../common/Modal/Modal.jsx'
import styles from './JobFormModal.module.css'

const textFields = [
  ['description', 'Mô tả công việc'],
  ['requirement', 'Yêu cầu ứng viên'],
  ['benefit', 'Quyền lợi'],
  ['qualification', 'Trình độ'],
  ['workType', 'Hình thức làm việc'],
  ['workingTime', 'Thời gian làm việc'],
]
const numberFields = ['experience', 'quantity', 'minSalary', 'maxSalary']

function getInitialValues(job) {
  return {
    title: job?.title || '',
    categoryId: String(job?.categoryId ?? job?.category?.id ?? ''),
    description: job?.description || '',
    requirement: job?.requirement || '',
    benefit: job?.benefit || '',
    experience: job?.experience == null ? '' : String(job.experience),
    dueDate: getDateInputValue(job?.dueDate),
    quantity: job?.quantity == null ? '' : String(job.quantity),
    minSalary: job?.minSalary == null ? '' : String(job.minSalary),
    maxSalary: job?.maxSalary == null ? '' : String(job.maxSalary),
    qualification: job?.qualification || '',
    workType: job?.workType || '',
    workingTime: job?.workingTime || '',
  }
}

function getDateInputValue(value) {
  if (!value) return ''

  const datePrefix = /^(\d{4}-\d{2}-\d{2})/.exec(String(value))
  if (datePrefix) return datePrefix[1]

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getOptionalNumber(value) {
  if (String(value).trim() === '') return undefined
  const number = Number(value)
  return Number.isFinite(number) ? number : Number.NaN
}

function isValidDateInput(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return date.getFullYear() === Number(match[1])
    && date.getMonth() === Number(match[2]) - 1
    && date.getDate() === Number(match[3])
}

function validate(values) {
  const errors = {}
  const title = values.title.trim()
  const categoryId = Number(values.categoryId)
  const quantity = getOptionalNumber(values.quantity)
  const minSalary = getOptionalNumber(values.minSalary)
  const maxSalary = getOptionalNumber(values.maxSalary)
  const experience = getOptionalNumber(values.experience)

  if (!title) errors.title = 'Vui lòng nhập tiêu đề tin tuyển dụng.'
  if (!values.categoryId || !Number.isInteger(categoryId) || categoryId < 1) {
    errors.categoryId = 'Vui lòng chọn danh mục ngành nghề.'
  }
  if (quantity !== undefined && (!Number.isInteger(quantity) || quantity < 1)) {
    errors.quantity = 'Số lượng cần tuyển phải là số nguyên từ 1 trở lên.'
  }
  if (experience !== undefined && !Number.isFinite(experience)) {
    errors.experience = 'Kinh nghiệm phải là một số hợp lệ.'
  }
  if (minSalary !== undefined && (!Number.isFinite(minSalary) || minSalary < 0)) {
    errors.minSalary = 'Mức lương tối thiểu phải từ 0 trở lên.'
  }
  if (maxSalary !== undefined && (!Number.isFinite(maxSalary) || maxSalary < 0)) {
    errors.maxSalary = 'Mức lương tối đa phải từ 0 trở lên.'
  }
  if (
    minSalary !== undefined
    && maxSalary !== undefined
    && Number.isFinite(minSalary)
    && Number.isFinite(maxSalary)
    && minSalary > maxSalary
  ) {
    errors.maxSalary = 'Mức lương tối đa phải lớn hơn hoặc bằng mức lương tối thiểu.'
  }
  if (values.dueDate && !isValidDateInput(values.dueDate)) {
    errors.dueDate = 'Hạn nộp không hợp lệ.'
  }

  return errors
}

function createPayload(values, isEditing) {
  const payload = {
    title: values.title.trim(),
    categoryId: Number(values.categoryId),
  }

  textFields.forEach(([key]) => {
    const value = values[key].trim()
    if (value) payload[key] = value
    else if (isEditing) payload[key] = null
  })

  numberFields.forEach((key) => {
    const value = getOptionalNumber(values[key])
    if (value !== undefined) payload[key] = value
    else if (isEditing) payload[key] = null
  })

  if (values.dueDate) payload.dueDate = values.dueDate
  else if (isEditing) payload.dueDate = null

  return payload
}

function getSubmitLabel(isSubmitting, isEditing) {
  if (isSubmitting) return 'Đang lưu...'
  if (isEditing) return 'Lưu thay đổi'
  return 'Đăng tin'
}

function JobFormModal({
  isOpen,
  onClose,
  initialJob,
  categories,
  categoriesError,
  isRetryingCategories,
  retryCategories,
  onSave,
}) {
  const formId = useId()
  const [values, setValues] = useState(() => getInitialValues(initialJob))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isEditing = Boolean(initialJob)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await onSave(createPayload(values, isEditing))
    } catch (error) {
      setFormError(error.message || 'Không thể lưu tin tuyển dụng. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleClose() {
    if (!isSubmitting) onClose()
  }

  const footer = (
    <>
      <button
        className={clsx('button', 'button-quiet', styles.cancelButton)}
        type="button"
        disabled={isSubmitting}
        onClick={handleClose}
      >
        Hủy
      </button>
      <button
        className={clsx('button', 'button-search', styles.saveButton)}
        type="submit"
        form={formId}
        disabled={isSubmitting}
      >
        {getSubmitLabel(isSubmitting, isEditing)}
      </button>
    </>
  )

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Chỉnh sửa tin tuyển dụng' : 'Đăng tin tuyển dụng mới'}
      size="lg"
      closeOnBackdrop={!isSubmitting}
      showCloseButton
      closeButtonDisabled={isSubmitting}
      dialogClassName={styles.dialog}
      contentClassName={styles.modalContent}
      footerClassName={styles.modalFooter}
      footer={footer}
    >
      <form id={formId} className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && <p className={styles.formError} role="alert">{formError}</p>}

        {categoriesError && (
          <div className={styles.categoriesError} role="alert">
            <span>{categoriesError}</span>
            <button type="button" disabled={isRetryingCategories} onClick={retryCategories}>
              {isRetryingCategories ? 'Đang thử...' : 'Thử lại'}
            </button>
          </div>
        )}

        <div className={styles.fields}>
          <label className={clsx(styles.field, styles.fieldWide)}>
            <span>Tiêu đề công việc <b>*</b></span>
            <input
              name="title"
              value={values.title}
              aria-invalid={Boolean(errors.title)}
              onChange={handleChange}
            />
            {errors.title && <small className={styles.fieldError}>{errors.title}</small>}
          </label>

          <label className={styles.field}>
            <span>Danh mục ngành nghề <b>*</b></span>
            <select
              name="categoryId"
              value={values.categoryId}
              aria-invalid={Boolean(errors.categoryId)}
              onChange={handleChange}
            >
              <option value="">Chọn danh mục</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            {errors.categoryId && <small className={styles.fieldError}>{errors.categoryId}</small>}
          </label>

          <label className={styles.field}>
            <span>Hạn nộp</span>
            <input
              name="dueDate"
              type="date"
              value={values.dueDate}
              aria-invalid={Boolean(errors.dueDate)}
              onChange={handleChange}
            />
            {errors.dueDate && <small className={styles.fieldError}>{errors.dueDate}</small>}
          </label>

          <label className={styles.field}>
            <span>Số lượng tuyển</span>
            <input
              name="quantity"
              type="number"
              min="1"
              step="1"
              value={values.quantity}
              aria-invalid={Boolean(errors.quantity)}
              onChange={handleChange}
            />
            {errors.quantity && <small className={styles.fieldError}>{errors.quantity}</small>}
          </label>

          <label className={styles.field}>
            <span>Kinh nghiệm (năm)</span>
            <input
              name="experience"
              type="number"
              step="any"
              value={values.experience}
              aria-invalid={Boolean(errors.experience)}
              onChange={handleChange}
            />
            {errors.experience && <small className={styles.fieldError}>{errors.experience}</small>}
          </label>

          <label className={styles.field}>
            <span>Lương tối thiểu</span>
            <input
              name="minSalary"
              type="number"
              min="0"
              step="any"
              value={values.minSalary}
              aria-invalid={Boolean(errors.minSalary)}
              onChange={handleChange}
            />
            {errors.minSalary && <small className={styles.fieldError}>{errors.minSalary}</small>}
          </label>

          <label className={styles.field}>
            <span>Lương tối đa</span>
            <input
              name="maxSalary"
              type="number"
              min="0"
              step="any"
              value={values.maxSalary}
              aria-invalid={Boolean(errors.maxSalary)}
              onChange={handleChange}
            />
            {errors.maxSalary && <small className={styles.fieldError}>{errors.maxSalary}</small>}
          </label>

          {textFields.map(([name, label]) => (
            <label className={clsx(styles.field, styles.fieldWide)} key={name}>
              <span>{label}</span>
              <textarea
                name={name}
                rows={name === 'description' ? 4 : 3}
                value={values[name]}
                onChange={handleChange}
              />
            </label>
          ))}
        </div>
      </form>
    </Modal>
  )
}

export default JobFormModal
