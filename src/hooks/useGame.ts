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
  canClickCards: boolean
  startGame: (difficulty: Difficulty) => void
  handleCardClick: (cardId: string) => void
  pauseGame: () => void
  resumeGame: () => void
  restartGame: () => void
}

type GamePhase = 'idle' | 'waitingSecond' | 'processing'

type PendingFlipBack = {
  timerId: ReturnType<typeof setTimeout>
  firstId: string
  secondId: string
}

export function useGame(initialDifficulty: Difficulty | null): UseGameReturn {
  const [cards, setCards] = useState<Card[]>([])
  const [moves, setMoves] = useState(0)
  const [timer, setTimer] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isVictory, setIsVictory] = useState(false)
  const [bestScore, setBestScoreState] = useState<BestScore | null>(null)

  const [gamePhase, setGamePhase] = useState<GamePhase>('idle')
  const [firstSelectedCardId, setFirstSelectedCardId] = useState<string | null>(null)

  const gameTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const pendingFlipBackRef = useRef<PendingFlipBack | null>(null)

  const currentDifficultyRef = useRef<Difficulty | null>(initialDifficulty)
  const movesRef = useRef(0)
  const timerRef = useRef(0)
  const cardsRef = useRef<Card[]>([])

  useEffect(() => {
    cardsRef.current = cards
  }, [cards])

  const canClickCards = gamePhase === 'idle' || gamePhase === 'waitingSecond'

  const clearPendingFlipBackTimer = useCallback(() => {
    if (pendingFlipBackRef.current) {
      clearTimeout(pendingFlipBackRef.current.timerId)
      pendingFlipBackRef.current = null
    }
  }, [])

  const stopGameTimer = useCallback(() => {
    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current)
      gameTimerRef.current = null
    }
  }, [])

  const resetGame = useCallback(() => {
    clearPendingFlipBackTimer()
    stopGameTimer()

    setCards([])
    setMoves(0)
    setTimer(0)
    setGamePhase('idle')
    setFirstSelectedCardId(null)
    setIsPlaying(false)
    setIsPaused(false)
    setIsVictory(false)

    movesRef.current = 0
    timerRef.current = 0
    cardsRef.current = []
  }, [clearPendingFlipBackTimer, stopGameTimer])

  const startGame = useCallback((selectedDifficulty: Difficulty) => {
    resetGame()

    currentDifficultyRef.current = selectedDifficulty
    const newCards = generateCards(selectedDifficulty)
    setCards(newCards)
    cardsRef.current = newCards

    setIsPlaying(true)
    setBestScoreState(getBestScore(selectedDifficulty))

    gameTimerRef.current = setInterval(() => {
      timerRef.current += 1
      setTimer(timerRef.current)
    }, 1000)
  }, [resetGame])

  const pauseGame = useCallback(() => {
    if (isPlaying && !isVictory && !isPaused) {
      setIsPaused(true)
      stopGameTimer()
    }
  }, [isPlaying, isVictory, isPaused, stopGameTimer])

  const resumeGame = useCallback(() => {
    if (isPaused) {
      setIsPaused(false)
      gameTimerRef.current = setInterval(() => {
        timerRef.current += 1
        setTimer(timerRef.current)
      }, 1000)
    }
  }, [isPaused])

  const restartGame = useCallback(() => {
    if (currentDifficultyRef.current) {
      startGame(currentDifficultyRef.current)
    }
  }, [startGame])

  const executeFlipBack = useCallback((firstId: string, secondId: string) => {
    if (
      pendingFlipBackRef.current &&
      pendingFlipBackRef.current.firstId === firstId &&
      pendingFlipBackRef.current.secondId === secondId
    ) {
      pendingFlipBackRef.current = null
    }

    setCards((prevCards) =>
      prevCards.map((card) => {
        if (card.id === firstId || card.id === secondId) {
          return { ...card, isFlipped: false }
        }
        return card
      })
    )

    setFirstSelectedCardId(null)
    setGamePhase('idle')
  }, [])

  const handleCardClick = useCallback(
    (cardId: string) => {
      if (isPaused || isVictory) {
        return
      }

      if (gamePhase === 'processing') {
        return
      }

      const currentCards = cardsRef.current
      const clickedCard = currentCards.find((c) => c.id === cardId)

      if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) {
        return
      }

      if (gamePhase === 'idle') {
        setCards((prevCards) =>
          prevCards.map((card) =>
            card.id === cardId ? { ...card, isFlipped: true } : card
          )
        )
        setFirstSelectedCardId(cardId)
        setGamePhase('waitingSecond')
        return
      }

      if (gamePhase === 'waitingSecond') {
        if (firstSelectedCardId === null) {
          return
        }

        if (firstSelectedCardId === cardId) {
          return
        }

        const firstCard = currentCards.find((c) => c.id === firstSelectedCardId)
        if (!firstCard) {
          return
        }

        setCards((prevCards) =>
          prevCards.map((card) =>
            card.id === cardId ? { ...card, isFlipped: true } : card
          )
        )

        movesRef.current += 1
        setMoves(movesRef.current)

        setGamePhase('processing')

        const currentFirstId = firstSelectedCardId
        const currentSecondId = cardId

        setCards((prevCards) => {
          const fCard = prevCards.find((c) => c.id === currentFirstId)
          const sCard = prevCards.find((c) => c.id === currentSecondId)

          if (!fCard || !sCard) {
            return prevCards
          }

          if (fCard.value === sCard.value) {
            const matchedCards = prevCards.map((card) => {
              if (card.id === currentFirstId || card.id === currentSecondId) {
                return { ...card, isMatched: true }
              }
              return card
            })

            setFirstSelectedCardId(null)
            setGamePhase('idle')

            if (checkVictory(matchedCards)) {
              stopGameTimer()
              setIsVictory(true)
              if (currentDifficultyRef.current) {
                setBestScoreState((prev: BestScore | null) => {
                  const isNewRecord = setBestScore(
                    currentDifficultyRef.current!,
                    movesRef.current,
                    timerRef.current
                  )
                  if (isNewRecord || !prev) {
                    return getBestScore(currentDifficultyRef.current!)
                  }
                  return prev
                })
              }
            }

            return matchedCards
          } else {
            const timerId = setTimeout(() => {
              executeFlipBack(currentFirstId, currentSecondId)
            }, 1000)

            pendingFlipBackRef.current = {
              timerId,
              firstId: currentFirstId,
              secondId: currentSecondId,
            }

            return prevCards
          }
        })
      }
    },
    [isPaused, isVictory, gamePhase, firstSelectedCardId, stopGameTimer, executeFlipBack]
  )

  useEffect(() => {
    return () => {
      stopGameTimer()
      clearPendingFlipBackTimer()
    }
  }, [stopGameTimer, clearPendingFlipBackTimer])

  return {
    cards,
    moves,
    timer,
    isPlaying,
    isPaused,
    isVictory,
    bestScore,
    canClickCards,
    startGame,
    handleCardClick,
    pauseGame,
    resumeGame,
    restartGame,
  }
}
