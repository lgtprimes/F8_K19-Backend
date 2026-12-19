import clsx from 'clsx'
import Modal from '../../common/Modal/Modal.jsx'
import styles from './LoginPromptModal.module.css'

function LoginPromptModal({ isOpen, onClose, onLogin }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Đăng nhập để ứng tuyển"
      size="sm"
      footer={(
        <>
          <button 
            className={clsx('button', 'button-outline')} 
            type="button" onClick={onClose}
            >
            Để sau
          </button>
          <button 
            className={clsx('button', 'button-search')} 
            type="button" onClick={onLogin}
            >
            Đăng nhập
          </button>
        </>
      )}
    >
      <p className={styles.message}>
        Đăng nhập bằng tài khoản ứng viên để gửi hồ sơ cho công việc này.
      </p>
    </Modal>
  )
}

export default LoginPromptModal
