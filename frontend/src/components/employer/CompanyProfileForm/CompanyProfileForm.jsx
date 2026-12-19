import clsx from 'clsx'
import { useState } from 'react'
import styles from './CompanyProfileForm.module.css'

const initialValues = {
  tax: '',
  name: '',
  nameEng: '',
  description: '',
  email: '',
  phone: '',
  website: '',
}

function validate(values) {
  const errors = {}
  const tax = values.tax.trim()
  const name = values.name.trim()
  const email = values.email.trim()

  if (!tax) errors.tax = 'Vui lòng nhập mã số thuế.'
  if (tax.length > 50) errors.tax = 'Mã số thuế không được vượt quá 50 ký tự.'
  if (!name) errors.name = 'Vui lòng nhập tên công ty.'
  if (name.length > 255) errors.name = 'Tên công ty không được vượt quá 255 ký tự.'
  if (!email) errors.email = 'Vui lòng nhập email liên hệ.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Email liên hệ chưa đúng định dạng.'
  }
  if (values.nameEng.trim().length > 255) {
    errors.nameEng = 'Tên tiếng Anh không được vượt quá 255 ký tự.'
  }
  if (values.phone.trim().length > 50) {
    errors.phone = 'Số điện thoại không được vượt quá 50 ký tự.'
  }

  return errors
}

function createPayload(values) {
  const payload = {}

  Object.entries(values).forEach(([key, value]) => {
    const trimmed = value.trim()
    if (trimmed) payload[key] = trimmed
  })

  return payload
}

function CompanyProfileForm({ onSubmit }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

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
      await onSubmit(createPayload(values))
    } catch (error) {
      setFormError(error.message || 'Không thể tạo hồ sơ công ty. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.formHeading}>
        <span className={styles.formIcon} aria-hidden="true">
          <i className="fa-regular fa-building" />
        </span>
        <div>
          <h2>Tạo hồ sơ công ty</h2>
          <p>Hoàn tất thông tin công ty để bắt đầu đăng tin tuyển dụng.</p>
        </div>
      </div>

      {formError && <p className={styles.formError} role="alert">{formError}</p>}

      <div className={styles.fields}>
        <label className={styles.field}>
          <span>Mã số thuế <b>*</b></span>
          <input
            name="tax"
            value={values.tax}
            maxLength={50}
            autoComplete="off"
            aria-invalid={Boolean(errors.tax)}
            onChange={handleChange}
          />
          {errors.tax && <small className={styles.fieldError}>{errors.tax}</small>}
        </label>

        <label className={styles.field}>
          <span>Tên công ty <b>*</b></span>
          <input
            name="name"
            value={values.name}
            maxLength={255}
            autoComplete="organization"
            aria-invalid={Boolean(errors.name)}
            onChange={handleChange}
          />
          {errors.name && <small className={styles.fieldError}>{errors.name}</small>}
        </label>

        <label className={styles.field}>
          <span>Email liên hệ <b>*</b></span>
          <input
            name="email"
            type="email"
            value={values.email}
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            onChange={handleChange}
          />
          {errors.email && <small className={styles.fieldError}>{errors.email}</small>}
        </label>

        <label className={styles.field}>
          <span>Tên tiếng Anh</span>
          <input
            name="nameEng"
            value={values.nameEng}
            maxLength={255}
            autoComplete="organization-title"
            aria-invalid={Boolean(errors.nameEng)}
            onChange={handleChange}
          />
          {errors.nameEng && <small className={styles.fieldError}>{errors.nameEng}</small>}
        </label>

        <label className={styles.field}>
          <span>Số điện thoại</span>
          <input
            name="phone"
            value={values.phone}
            maxLength={50}
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            onChange={handleChange}
          />
          {errors.phone && <small className={styles.fieldError}>{errors.phone}</small>}
        </label>

        <label className={clsx(styles.field, styles.fieldWide)}>
          <span>Website</span>
          <input
            name="website"
            value={values.website}
            autoComplete="url"
            onChange={handleChange}
          />
        </label>

        <label className={clsx(styles.field, styles.fieldWide)}>
          <span>Mô tả công ty</span>
          <textarea
            name="description"
            rows={4}
            value={values.description}
            onChange={handleChange}
          />
        </label>
      </div>

      <button
        className={clsx('button', 'button-search', styles.submitButton)}
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Đang tạo hồ sơ...' : 'Tạo hồ sơ công ty'}
      </button>
    </form>
  )
}

export default CompanyProfileForm
