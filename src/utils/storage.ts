import { BestScore, Difficulty } from '../types'

const STORAGE_KEY = 'memory_game_best_scores'

export function getBestScore(difficulty: Difficulty): BestScore | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    
    const scores: BestScore[] = JSON.parse(stored)
    return scores.find((score) => score.difficulty === difficulty) || null
  } catch {
    return null
  }
}

export function setBestScore(
  difficulty: Difficulty,
  moves: number,
  time: number
): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const scores: BestScore[] = stored ? JSON.parse(stored) : []
    
    const existingIndex = scores.findIndex((s) => s.difficulty === difficulty)
    const newScore: BestScore = { difficulty, moves, time }
    
    if (existingIndex === -1) {
      scores.push(newScore)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores))
      return true
    }
    
    const existing = scores[existingIndex]
    const isBetter = moves < existing.moves || (moves === existing.moves && time < existing.time)
    
    if (isBetter) {
      scores[existingIndex] = newScore
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores))
    }
    
    return isBetter
  } catch {
    return false
  }
}

export function getAllBestScores(): BestScore[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}
