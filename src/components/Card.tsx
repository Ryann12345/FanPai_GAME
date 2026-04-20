import { Card as CardType } from '../types'
import './Card.css'

interface CardProps {
  card: CardType
  onClick: () => void
  disabled: boolean
}

export function Card({ card, onClick, disabled }: CardProps) {
  const isActuallyDisabled = disabled || card.isFlipped || card.isMatched

  const handleClick = () => {
    if (isActuallyDisabled) {
      return
    }
    onClick()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!isActuallyDisabled) {
        onClick()
      }
    }
  }

  return (
    <div
      className={`card-container ${card.isFlipped || card.isMatched ? 'flipped' : ''} ${
        card.isMatched ? 'matched' : ''
      } ${isActuallyDisabled ? 'disabled' : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={isActuallyDisabled ? -1 : 0}
      aria-disabled={isActuallyDisabled}
      aria-label={card.isFlipped || card.isMatched ? `卡片 ${card.value}` : '未翻开的卡片'}
      onKeyDown={handleKeyDown}
      style={{
        pointerEvents: isActuallyDisabled ? 'none' : 'auto',
        cursor: isActuallyDisabled ? 'default' : 'pointer',
      }}
    >
      <div className="card">
        <div className="card-face card-back">
          <span className="card-icon">?</span>
        </div>
        <div className="card-face card-front">
          <span className="card-symbol">{card.value}</span>
        </div>
      </div>
    </div>
  )
}
