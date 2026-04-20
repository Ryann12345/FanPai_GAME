import { useState, useCallback, useEffect, useRef } from 'react'
import { Card, Difficulty, BestScore } from '../types'
import { generateCards, checkVictory } from '../utils/game'
import { getBestScore, setBestScore } from '../utils/storage'

export type { Difficulty } from '../types'

interface UseGameReturn {
  cards: Card[]
  moves: number
  timer: number
  isPlaying: boolean
  isPaused: boolean
  isVictory: boolean
  bestScore: BestScore | null
  startGame: (difficulty: Difficulty) => void
  handleCardClick: (cardId: string) => void
  pauseGame: () => void
  resumeGame: () => void
  restartGame: () => void
}

export function useGame(initialDifficulty: Difficulty | null): UseGameReturn {
  const [cards, setCards] = useState<Card[]>([])
  const [moves, setMoves] = useState(0)
  const [timer, setTimer] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isVictory, setIsVictory] = useState(false)
  const [bestScore, setBestScoreState] = useState<BestScore | null>(null)
  
  const firstSelectedCard = useRef<Card | null>(null)
  const secondSelectedCard = useRef<Card | null>(null)
  const locked = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const currentDifficulty = useRef<Difficulty | null>(initialDifficulty)

  const startTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    timerRef.current = setInterval(() => {
      setTimer((prev) => prev + 1)
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startGame = useCallback((selectedDifficulty: Difficulty) => {
    currentDifficulty.current = selectedDifficulty
    setCards(generateCards(selectedDifficulty))
    setMoves(0)
    setTimer(0)
    setIsPlaying(true)
    setIsPaused(false)
    setIsVictory(false)
    firstSelectedCard.current = null
    secondSelectedCard.current = null
    locked.current = false
    setBestScoreState(getBestScore(selectedDifficulty))
    startTimer()
  }, [startTimer])

  const pauseGame = useCallback(() => {
    if (isPlaying && !isVictory && !isPaused) {
      setIsPaused(true)
      stopTimer()
    }
  }, [isPlaying, isVictory, isPaused, stopTimer])

  const resumeGame = useCallback(() => {
    if (isPaused) {
      setIsPaused(false)
      startTimer()
    }
  }, [isPaused, startTimer])

  const restartGame = useCallback(() => {
    stopTimer()
    if (currentDifficulty.current) {
      startGame(currentDifficulty.current)
    }
  }, [stopTimer, startGame])

  const resetSelection = useCallback(() => {
    if (firstSelectedCard.current && secondSelectedCard.current) {
      setCards((prevCards) =>
        prevCards.map((card) => {
          if (card.id === firstSelectedCard.current?.id || card.id === secondSelectedCard.current?.id) {
            return { ...card, isFlipped: false }
          }
          return card
        })
      )
    }
    firstSelectedCard.current = null
    secondSelectedCard.current = null
    locked.current = false
  }, [])

  const handleCardClick = useCallback((cardId: string) => {
    if (locked.current || isPaused || isVictory) return

    const clickedCard = cards.find((card) => card.id === cardId)
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) return

    const newCards = cards.map((card) =>
      card.id === cardId ? { ...card, isFlipped: true } : card
    )
    setCards(newCards)

    if (!firstSelectedCard.current) {
      firstSelectedCard.current = clickedCard
    } else if (!secondSelectedCard.current) {
      secondSelectedCard.current = clickedCard
      setMoves((prev) => prev + 1)
      locked.current = true

      if (firstSelectedCard.current.value === secondSelectedCard.current.value) {
        const matchedCards = newCards.map((card) => {
          if (card.id === firstSelectedCard.current?.id || card.id === secondSelectedCard.current?.id) {
            return { ...card, isMatched: true }
          }
          return card
        })
        setCards(matchedCards)
        firstSelectedCard.current = null
        secondSelectedCard.current = null
        locked.current = false

        if (checkVictory(matchedCards)) {
          stopTimer()
          setIsVictory(true)
          if (currentDifficulty.current) {
            const currentMoves = moves + 1
            setBestScoreState((prev: BestScore | null) => {
              const isNewRecord = setBestScore(currentDifficulty.current!, currentMoves, timer)
              if (isNewRecord || !prev) {
                return getBestScore(currentDifficulty.current!)
              }
              return prev
            })
          }
        }
      } else {
        setTimeout(resetSelection, 1000)
      }
    }
  }, [cards, isPaused, isVictory, moves, timer, resetSelection, stopTimer])

  useEffect(() => {
    return () => {
      stopTimer()
    }
  }, [stopTimer])

  return {
    cards,
    moves,
    timer,
    isPlaying,
    isPaused,
    isVictory,
    bestScore,
    startGame,
    handleCardClick,
    pauseGame,
    resumeGame,
    restartGame,
  }
}
