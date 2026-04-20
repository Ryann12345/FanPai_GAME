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

type PendingPair = {
  firstId: string
  secondId: string
  timerId: ReturnType<typeof setTimeout>
}

export function useGame(initialDifficulty: Difficulty | null): UseGameReturn {
  const [cards, setCards] = useState<Card[]>([])
  const [moves, setMoves] = useState(0)
  const [timer, setTimer] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isVictory, setIsVictory] = useState(false)
  const [bestScore, setBestScoreState] = useState<BestScore | null>(null)

  const firstSelectedId = useRef<string | null>(null)
  const pendingPair = useRef<PendingPair | null>(null)

  const gameTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const currentDifficulty = useRef<Difficulty | null>(initialDifficulty)
  const currentMoves = useRef(0)
  const currentTimer = useRef(0)

  const clearPendingTimer = useCallback(() => {
    if (pendingPair.current) {
      clearTimeout(pendingPair.current.timerId)
      pendingPair.current = null
    }
  }, [])

  const startGameTimer = useCallback(() => {
    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current)
    }
    gameTimerRef.current = setInterval(() => {
      setTimer((prev) => {
        currentTimer.current = prev + 1
        return prev + 1
      })
    }, 1000)
  }, [])

  const stopGameTimer = useCallback(() => {
    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current)
      gameTimerRef.current = null
    }
  }, [])

  const resetAllState = useCallback(() => {
    clearPendingTimer()
    firstSelectedId.current = null
    pendingPair.current = null
    currentMoves.current = 0
    currentTimer.current = 0
  }, [clearPendingTimer])

  const executeFlipBack = useCallback((fId: string, sId: string) => {
    if (pendingPair.current?.firstId === fId && pendingPair.current?.secondId === sId) {
      pendingPair.current = null
    }

    setCards((prevCards) =>
      prevCards.map((card) => {
        if (card.id === fId || card.id === sId) {
          return { ...card, isFlipped: false }
        }
        return card
      })
    )

    firstSelectedId.current = null
  }, [])

  const startGame = useCallback((selectedDifficulty: Difficulty) => {
    stopGameTimer()
    resetAllState()

    currentDifficulty.current = selectedDifficulty
    setCards(generateCards(selectedDifficulty))
    setMoves(0)
    setTimer(0)
    setIsPlaying(true)
    setIsPaused(false)
    setIsVictory(false)
    setBestScoreState(getBestScore(selectedDifficulty))

    startGameTimer()
  }, [stopGameTimer, resetAllState, startGameTimer])

  const pauseGame = useCallback(() => {
    if (isPlaying && !isVictory && !isPaused) {
      setIsPaused(true)
      stopGameTimer()
    }
  }, [isPlaying, isVictory, isPaused, stopGameTimer])

  const resumeGame = useCallback(() => {
    if (isPaused) {
      setIsPaused(false)
      startGameTimer()
    }
  }, [isPaused, startGameTimer])

  const restartGame = useCallback(() => {
    if (currentDifficulty.current) {
      startGame(currentDifficulty.current)
    }
  }, [startGame])

  const handleCardClick = useCallback((cardId: string) => {
    if (isPaused || isVictory) {
      return
    }

    const firstId = firstSelectedId.current
    const pending = pendingPair.current

    if (pending !== null) {
      return
    }

    if (firstId === cardId) {
      return
    }

    let cardCanBeFlipped = false

    setCards((prevCards) => {
      const targetCard = prevCards.find((c) => c.id === cardId)

      if (!targetCard || targetCard.isFlipped || targetCard.isMatched) {
        cardCanBeFlipped = false
        return prevCards
      }

      cardCanBeFlipped = true
      return prevCards.map((c) =>
        c.id === cardId ? { ...c, isFlipped: true } : c
      )
    })

    if (!cardCanBeFlipped) {
      return
    }

    if (firstId === null) {
      firstSelectedId.current = cardId
      return
    }

    currentMoves.current += 1
    setMoves(currentMoves.current)

    setCards((prevCards) => {
      const firstCard = prevCards.find((c) => c.id === firstId)
      const secondCard = prevCards.find((c) => c.id === cardId)

      if (!firstCard || !secondCard) {
        return prevCards
      }

      if (firstCard.value === secondCard.value) {
        const matchedCards = prevCards.map((c) => {
          if (c.id === firstId || c.id === cardId) {
            return { ...c, isMatched: true }
          }
          return c
        })

        firstSelectedId.current = null

        if (checkVictory(matchedCards)) {
          stopGameTimer()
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
        const timerId = setTimeout(() => {
          executeFlipBack(firstId, cardId)
        }, 1000)

        pendingPair.current = {
          firstId,
          secondId: cardId,
          timerId,
        }

        return prevCards
      }
    })
  }, [isPaused, isVictory, stopGameTimer, executeFlipBack])

  useEffect(() => {
    return () => {
      stopGameTimer()
      clearPendingTimer()
    }
  }, [stopGameTimer, clearPendingTimer])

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
