import { Difficulty, DIFFICULTY_CONFIG } from '../types'
import { getAllBestScores } from '../utils/storage'
import { formatTime } from '../utils/game'
import { useEffect, useState } from 'react'
import './StartScreen.css'

interface StartScreenProps {
  onStart: (difficulty: Difficulty) => void
}

export function StartScreen({ onStart }: StartScreenProps) {
  const [bestScores, setBestScores] = useState<Map<Difficulty, { moves: number; time: number } | null>>(
    new Map()
  )

  useEffect(() => {
    const scores = getAllBestScores()
    const scoreMap = new Map<Difficulty, { moves: number; time: number } | null>()
    ;(['easy', 'medium', 'hard'] as Difficulty[]).forEach((diff) => {
      const score = scores.find((s) => s.difficulty === diff)
      scoreMap.set(diff, score ? { moves: score.moves, time: score.time } : null)
    })
    setBestScores(scoreMap)
  }, [])

  const difficulties: { key: Difficulty; description: string }[] = [
    { key: 'easy', description: '6对卡片，4×3网格' },
    { key: 'medium', description: '9对卡片，6×3网格' },
    { key: 'hard', description: '12对卡片，6×4网格' },
  ]

  return (
    <div className="start-screen">
      <div className="start-content">
        <h1 className="title">记忆翻牌</h1>
        <p className="subtitle">翻开卡片，找到所有匹配的对子</p>

        <div className="difficulty-list">
          {difficulties.map(({ key, description }) => {
            const config = DIFFICULTY_CONFIG[key]
            const bestScore = bestScores.get(key)

            return (
              <button
                key={key}
                className="difficulty-btn"
                onClick={() => onStart(key)}
              >
                <div className="difficulty-info">
                  <span className="difficulty-name">{config.name}</span>
                  <span className="difficulty-desc">{description}</span>
                </div>
                {bestScore && (
                  <div className="best-score-info">
                    <span className="best-score-label">最佳</span>
                    <span className="best-score-value">
                      {bestScore.moves}步 · {formatTime(bestScore.time)}
                    </span>
                  </div>
                )}
                <span className="start-arrow">▶</span>
              </button>
            )
          })}
        </div>

        <div className="instructions">
          <h3>游戏规则</h3>
          <ul>
            <li>每次翻开两张卡片，相同则匹配成功</li>
            <li>不同则翻回去，继续尝试</li>
            <li>用最少的步数和最短的时间完成挑战</li>
            <li>你的最佳成绩会自动保存</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
