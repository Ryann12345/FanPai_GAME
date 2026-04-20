import './Modal.css'

interface PauseModalProps {
  isOpen: boolean
  onResume: () => void
  onRestart: () => void
  onBackToMenu: () => void
}

export function PauseModal({ isOpen, onResume, onRestart, onBackToMenu }: PauseModalProps) {
  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onResume}>
      <div className="modal-content pause-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pause-icon">⏸️</div>
        <h2 className="modal-title">游戏暂停</h2>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onBackToMenu}>
            返回菜单
          </button>
          <button className="btn btn-secondary" onClick={onRestart}>
            重新开始
          </button>
          <button className="btn btn-primary" onClick={onResume}>
            继续游戏
          </button>
        </div>
      </div>
    </div>
  )
}
