import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LOGOS, shuffle } from '../lib/logoQuiz'
import './JudgePresentationPage.css'
import './JudgeHeadToHeadPage.css'

const ZOOM = 2.6

function JudgeLogoQuizPage() {
  const [logos, setLogos] = useState(() => shuffle(LOGOS))
  const [index, setIndex] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const [isOver, setIsOver] = useState(false)
  const { icon, name, crop: [x, y] } = logos[index]
  const isLast = index === logos.length - 1

  function nextLogo() {
    if (isLast) {
      setIsOver(true)
      return
    }
    setIndex(index + 1)
    setIsRevealed(false)
  }

  function playAgain() {
    setLogos(shuffle(LOGOS))
    setIndex(0)
    setIsRevealed(false)
    setIsOver(false)
  }

  return (
    <main className="finale-presentation head-to-head">
      <header className="finale-masthead">
        <span><b>TT</b> &nbsp; The Tracey Trials</span>
        <Link to="/judge/head-to-head/trivia">← Back to the wheel</Link>
      </header>
      <h1 className="head-to-head-heading">Logo <em>quiz.</em></h1>
      <p className="finale-subtitle">Logo {index + 1} of {logos.length}. Keep going until someone gets one wrong!</p>
      <div className="head-to-head-logo">
        <svg viewBox="0 0 24 24" role="img" aria-label={isRevealed ? `${name} logo` : 'Cropped logo'}>
          {/* Keyed so a new logo appears already zoomed instead of animating from the last one. */}
          <g
            key={name}
            style={{
              transform: isRevealed
                ? 'translate(12px, 12px) scale(.8) translate(-12px, -12px)'
                : `translate(12px, 12px) scale(${ZOOM}) translate(${-x}px, ${-y}px)`,
            }}
          >
            <path d={icon.path} fill={`#${icon.hex}`} />
          </g>
        </svg>
      </div>
      <div className="head-to-head-result" role="status">
        {isRevealed && (
          <div className="head-to-head-pick">
            <strong>{name}</strong>
            {isOver && <span>Game over! {isLast ? 'That was the last logo.' : `Reached logo ${index + 1}.`}</span>}
          </div>
        )}
      </div>
      <div className="head-to-head-actions">
        {!isRevealed && (
          <button type="button" className="head-to-head-spin" onClick={() => setIsRevealed(true)}>
            Reveal answer
          </button>
        )}
        {isRevealed && !isOver && (
          <>
            <button type="button" className="head-to-head-spin" onClick={nextLogo}>
              {isLast ? 'Correct: finish' : 'Correct: next logo'}
            </button>
            <button type="button" className="head-to-head-spin head-to-head-wrong" onClick={() => setIsOver(true)}>
              Wrong: game over
            </button>
          </>
        )}
        {isOver && (
          <button type="button" className="head-to-head-spin" onClick={playAgain}>Play again</button>
        )}
      </div>
    </main>
  )
}

export default JudgeLogoQuizPage
