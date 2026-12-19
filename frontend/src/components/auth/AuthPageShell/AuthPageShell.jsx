import styles from './AuthPageShell.module.css'

function AuthPageShell({ eyebrow, title, description, children }) {
  return (
    <section className={styles.authPage}>
      <div className={styles.authCard}>
        <span className={styles.sectionKicker}>{eyebrow}</span>
        <h1>{title}</h1>
        <p className={styles.description}>{description}</p>
        {children}
      </div>
    </section>
  )
}

export default AuthPageShell
