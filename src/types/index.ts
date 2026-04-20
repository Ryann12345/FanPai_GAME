export type Difficulty = 'easy' | 'medium' | 'hard'

export interface Card {
  id: string
  value: string
  isFlipped: boolean
  isMatched: boolean
}

export interface BestScore {
  moves: number
  time: number
  difficulty: Difficulty
}

export interface GameState {
  cards: Card[]
  moves: number
  timer: number
  isPlaying: boolean
  isPaused: boolean
  isVictory: boolean
  difficulty: Difficulty | null
  firstSelectedCard: Card | null
  secondSelectedCard: Card | null
  locked: boolean
}

export const DIFFICULTY_CONFIG: Record<Difficulty, { pairs: number; name: string; gridCols: number }> = {
  easy: { pairs: 6, name: '简单', gridCols: 4 },
  medium: { pairs: 9, name: '中等', gridCols: 6 },
  hard: { pairs: 12, name: '困难', gridCols: 6 },
}

export const CARD_SYMBOLS = [
  '🎮', '🎲', '🎯', '🎪', '🎨', '🎭',
  '🎰', '🎸', '🎺', '🎻', '🎬', '🎤',
  '🎧', '🎹', '🥁', '🎵', '🎶', '🎼',
]
