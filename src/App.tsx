import { useState } from 'react'
import { useGame, Difficulty } from './hooks/useGame'
import { GameBoard } from './components/GameBoard'
import { Header } from './components/Header'
import { StartScreen } from './components/StartScreen'
import { VictoryModal } from './components/VictoryModal'
import { PauseModal } from './components/PauseModal'
import './App.css'

function App() {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)
  const {
    cards,
    moves,
    timer,
    isPaused,
    isVictory,
    bestScore,
    canClickCards,
    startGame,
    handleCardClick,
    pauseGame,
    resumeGame,
    restartGame,
  } = useGame(difficulty)

  const handleStart = (selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty)
    startGame(selectedDifficulty)
  }

  const handleRestart = () => {
    if (difficulty) {
      restartGame()
    }
  }

  const handleBackToMenu = () => {
    setDifficulty(null)
  }

  if (!difficulty) {
    return <StartScreen onStart={handleStart} />
  }

  return (
    <div className="app">
      <Header
        moves={moves}
        timer={timer}
        isPaused={isPaused}
        bestScore={bestScore}
        difficulty={difficulty}
        onPause={() => pauseGame()}
        onRestart={handleRestart}
        onBackToMenu={handleBackToMenu}
      />
      <GameBoard
        cards={cards}
        onCardClick={handleCardClick}
        difficulty={difficulty}
        disabled={!canClickCards}
      />
      <VictoryModal
        isOpen={isVictory}
        moves={moves}
        timer={timer}
        isNewRecord={!!bestScore && moves < bestScore.moves}
        onRestart={handleRestart}
        onBackToMenu={handleBackToMenu}
      />
      <PauseModal
        isOpen={isPaused}
        onResume={() => resumeGame()}
        onRestart={handleRestart}
        onBackToMenu={handleBackToMenu}
      />
    </div>
  )
}

export default App
