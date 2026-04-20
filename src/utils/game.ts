import { Card, Difficulty, DIFFICULTY_CONFIG, CARD_SYMBOLS } from '../types'

export function generateCards(difficulty: Difficulty): Card[] {
  const { pairs } = DIFFICULTY_CONFIG[difficulty]
  const selectedSymbols = CARD_SYMBOLS.slice(0, pairs)
  
  const cards: Card[] = []
  selectedSymbols.forEach((symbol, index) => {
    for (let i = 0; i < 2; i++) {
      cards.push({
        id: `${index}-${i}`,
        value: symbol,
        isFlipped: false,
        isMatched: false,
      })
    }
  })

  return shuffleArray(cards)
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function checkVictory(cards: Card[]): boolean {
  return cards.length > 0 && cards.every((card) => card.isMatched)
}
