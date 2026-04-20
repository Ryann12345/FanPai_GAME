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

interface GameStateRef {
  firstCardId: string | null
  secondCardId: string | null
  isLocked: boolean
}

export function useGame(initialDifficulty: Difficulty | null): UseGameReturn {
  const [cards, setCards] = useState<Card[]>([])
  const [moves, setMoves] = useState(0)
  const [timer, setTimer] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isVictory, setIsVictory] = useState(false)
  const [bestScore, setBestScoreState] = useState<BestScore | null>(null)

  const gameState = useRef<GameStateRef>({
    firstCardId: null,
    secondCardId: null,
    isLocked: false,
  })

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const currentDifficulty = useRef<Difficulty | null>(initialDifficulty)
  const currentMoves = useRef(0)
  const currentTimer = useRef(0)

  const startTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        currentTimer.current = prev + 1
        return prev + 1
      })
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const resetGameState = useCallback(() => {
    gameState.current = {
      firstCardId: null,
      secondCardId: null,
      isLocked: false,
    }
  }, [])

  const startGame = useCallback((selectedDifficulty: Difficulty) => {
    currentDifficulty.current = selectedDifficulty
    currentMoves.current = 0
    currentTimer.current = 0
    setCards(generateCards(selectedDifficulty))
    setMoves(0)
    setTimer(0)
    setIsPlaying(true)
    setIsPaused(false)
    setIsVictory(false)
    resetGameState()
    setBestScoreState(getBestScore(selectedDifficulty))
    startTimer()
  }, [startTimer, resetGameState])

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

  const flipCardsBack = useCallback((firstId: string, secondId: string) => {
    setCards((prevCards) =>
      prevCards.map((card) => {
        if (card.id === firstId || card.id === secondId) {
          return { ...card, isFlipped: false }
        }
        return card
      })
    )
    gameState.current.firstCardId = null
    gameState.current.secondCardId = null
    gameState.current.isLocked = false
  }, [])

  const handleCardClick = useCallback((cardId: string) => {
    const state = gameState.current

    if (state.isLocked || isPaused || isVictory) {
      return
    }

    setCards((prevCards) => {
      const clickedCard = prevCards.find((card) => card.id === cardId)

      if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) {
        return prevCards
      }

      const newCards = prevCards.map((card) =>
        card.id === cardId ? { ...card, isFlipped: true } : card
      )

      if (state.firstCardId === null) {
        state.firstCardId = cardId
        return newCards
      }

      if (state.secondCardId === null) {
        state.secondCardId = cardId
        state.isLocked = true

        currentMoves.current += 1
        setMoves(currentMoves.current)

        const firstCard = newCards.find((c) => c.id === state.firstCardId)
        const secondCard = newCards.find((c) => c.id === state.secondCardId)

        if (firstCard && secondCard && firstCard.value === secondCard.value) {
          const matchedCards = newCards.map((card) => {
            if (card.id === state.firstCardId || card.id === state.secondCardId) {
              return { ...card, isMatched: true }
            }
            return card
          })

          state.firstCardId = null
          state.secondCardId = null
          state.isLocked = false

          if (checkVictory(matchedCards)) {
            stopTimer()
            setIsVictory(true)
            if (currentDifficulty.current) {
              setBestScoreState((prev: BestScore | null) => {
                const isNewRecord = setBestScore(
                  currentDifficulty.current!,
                  currentMoves.current,
                  currentTimer.current
                )
                if (isNewRecord || !prev) {
                  return getBestScore(currentDifficulty.current!)
                }
                return prev
              })
            }
          }

          return matchedCards
        } else {
          setTimeout(() => {
            if (state.firstCardId && state.secondCardId) {
              flipCardsBack(state.firstCardId, state.secondCardId)
            }
          }, 1000)

          return newCards
        }
      }

      return newCards
    })
  }, [isPaused, isVictory, flipCardsBack, stopTimer])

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
