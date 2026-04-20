import { Difficulty, BestScore, DIFFICULTY_CONFIG } from '../types'
import { formatTime } from '../utils/game'
import './Header.css'

interface HeaderProps {
  moves: number
  timer: number
  isPaused: boolean
  bestScore: BestScore | null
  difficulty: Difficulty
  onPause: () => void
  onRestart: () => void
  onBackToMenu: () => void
}

export function Header({
  moves,
  timer,
  isPaused,
  bestScore,
  difficulty,
  onPause,
  onRestart,
  onBackToMenu,
}: HeaderProps) {
  const config = DIFFICULTY_CONFIG[difficulty]

  return (
    <header className="header">
      <div className="header-left">
        <button
          className="btn btn-secondary btn-small"
          onClick={onBackToMenu}
          aria-label="返回菜单"
        >
          菜单
        </button>
        <span className="difficulty-badge">{config.name}</span>
      </div>

      <div className="header-center">
        <div className="stat">
          <span className="stat-label">步数</span>
          <span className="stat-value">{moves}</span>
        </div>
        <div className="stat">
          <span className="stat-label">时间</span>
          <span className="stat-value">{formatTime(timer)}</span>
        </div>
        {bestScore && (
          <div className="stat best">
            <span className="stat-label">最佳</span>
            <span className="stat-value">
              {bestScore.moves}步 {formatTime(bestScore.time)}
            </span>
          </div>
        )}
      </div>

      <div className="header-right">
        <button
          className="btn btn-secondary btn-small"
          onClick={onPause}
          disabled={isPaused}
          aria-label="暂停游戏"
        >
          暂停
        </button>
        <button
          className="btn btn-primary btn-small"
          onClick={onRestart}
          aria-label="重新开始"
        >
          重来
        </button>
      </div>
    </header>
  )
}
