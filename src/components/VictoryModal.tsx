import { formatTime } from '../utils/game'
import './Modal.css'

interface VictoryModalProps {
  isOpen: boolean
  moves: number
  timer: number
  isNewRecord: boolean
  onRestart: () => void
  onBackToMenu: () => void
}

export function VictoryModal({
  isOpen,
  moves,
  timer,
  isNewRecord,
  onRestart,
  onBackToMenu,
}: VictoryModalProps) {
  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onBackToMenu}>
      <div className="modal-content victory-modal" onClick={(e) => e.stopPropagation()}>
        <div className="victory-icon">🎉</div>
        <h2 className="modal-title">恭喜通关！</h2>
        
        {isNewRecord && (
          <div className="new-record-badge">
            <span>🏆 新纪录！</span>
          </div>
        )}

        <div className="victory-stats">
          <div className="victory-stat">
            <span className="victory-stat-label">总步数</span>
            <span className="victory-stat-value">{moves}</span>
          </div>
          <div className="victory-stat">
            <span className="victory-stat-label">用时</span>
            <span className="victory-stat-value">{formatTime(timer)}</span>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onBackToMenu}>
            返回菜单
          </button>
          <button className="btn btn-primary" onClick={onRestart}>
            再来一局
          </button>
        </div>
      </div>
    </div>
  )
}
