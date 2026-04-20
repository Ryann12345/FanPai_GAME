import { Card as CardType, Difficulty, DIFFICULTY_CONFIG } from '../types'
import { Card } from './Card'
import './GameBoard.css'

interface GameBoardProps {
  cards: CardType[]
  onCardClick: (cardId: string) => void
  difficulty: Difficulty
  disabled: boolean
}

export function GameBoard({ cards, onCardClick, difficulty, disabled }: GameBoardProps) {
  const config = DIFFICULTY_CONFIG[difficulty]

  return (
    <div
      className="game-board"
      style={{
        gridTemplateColumns: `repeat(${config.gridCols}, 1fr)`,
      }}
    >
      {cards.map((card) => (
        <Card
          key={card.id}
          card={card}
          onClick={() => onCardClick(card.id)}
          disabled={disabled}
        />
      ))}
    </div>
  )
}
