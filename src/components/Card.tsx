import { Card as CardType } from '../types'
import './Card.css'

interface CardProps {
  card: CardType
  onClick: () => void
  disabled: boolean
}

export function Card({ card, onClick, disabled }: CardProps) {
  const handleClick = () => {
    if (!disabled && !card.isFlipped && !card.isMatched) {
      onClick()
    }
  }

  const isDisabled = disabled || card.isFlipped || card.isMatched

  return (
    <div
      className={`card-container ${card.isFlipped || card.isMatched ? 'flipped' : ''} ${
        card.isMatched ? 'matched' : ''
      }`}
      onClick={handleClick}
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      aria-disabled={isDisabled}
      aria-label={card.isFlipped || card.isMatched ? `卡片 ${card.value}` : '未翻开的卡片'}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick()
        }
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
