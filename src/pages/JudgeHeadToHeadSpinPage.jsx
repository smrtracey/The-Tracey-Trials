import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { HEAD_TO_HEAD_CATEGORIES, pickChallenge, wheelRotation } from '../lib/headToHeadChallenges'
import './JudgePresentationPage.css'
import './JudgeHeadToHeadPage.css'

const CENTER = 200
const RADIUS = 196

// Angles are measured clockwise from the top, where the pointer sits.
function point(degrees) {
  const radians = (degrees * Math.PI) / 180
  return `${CENTER + RADIUS * Math.sin(radians)} ${CENTER - RADIUS * Math.cos(radians)}`
}

function Spinner({ category }) {
  const { challenges } = category
  const [searchParams] = useSearchParams()
  const chosen = challenges.find(({ name }) => name === searchParams.get('game'))
  const [rotation, setRotation] = useState(() => (
    chosen ? wheelRotation(0, challenges.indexOf(chosen), challenges.length) : 0
  ))
  const [target, setTarget] = useState(chosen ?? null)
  const [isSpinning, setIsSpinning] = useState(false)
  const slice = 360 / challenges.length

  function spin() {
    const next = pickChallenge(challenges, target)
    setTarget(next)
    setRotation((current) => wheelRotation(current, challenges.indexOf(next), challenges.length))
    setIsSpinning(true)
  }

  return (
    <main className="finale-presentation head-to-head">
      <header className="finale-masthead">
        <span><b>TT</b> &nbsp; The Tracey Trials</span>
        <Link to="/judge/head-to-head">← Back to categories</Link>
      </header>
      <h1 className="head-to-head-heading">
        <span aria-hidden="true">{category.icon}</span> {category.name}
      </h1>
      <div className="head-to-head-wheel">
        <span className="head-to-head-pointer" aria-hidden="true" />
        <svg
          viewBox="0 0 400 400"
          role="img"
          aria-label={`Wheel of ${category.name} games`}
          style={{ transform: `rotate(${rotation}deg)` }}
          onTransitionEnd={() => setIsSpinning(false)}
        >
          {challenges.map((challenge, index) => (
            <g key={challenge.name}>
              <path
                className="head-to-head-slice"
                d={`M ${CENTER} ${CENTER} L ${point(index * slice)} A ${RADIUS} ${RADIUS} 0 0 1 ${point((index + 1) * slice)} Z`}
              />
              <text
                x={CENTER + RADIUS - 12}
                y={CENTER}
                transform={`rotate(${(index + 0.5) * slice - 90} ${CENTER} ${CENTER})`}
              >
                {challenge.name}
              </text>
            </g>
          ))}
          <circle className="head-to-head-hub" cx={CENTER} cy={CENTER} r="30" />
        </svg>
      </div>
      <button type="button" className="head-to-head-spin" onClick={spin} disabled={isSpinning}>
        {isSpinning ? 'Spinning…' : target ? 'Spin again' : 'Spin'}
      </button>
      <div className="head-to-head-result" role="status">
        {target && !isSpinning && (
          <div className="head-to-head-pick">
            <strong>{target.name}</strong>
            <span>{target.description}</span>
            {target.gamePath && (
              <Link className="head-to-head-spin" to={target.gamePath}>Start game</Link>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

function JudgeHeadToHeadSpinPage() {
  const { categoryId } = useParams()
  const category = HEAD_TO_HEAD_CATEGORIES.find(({ id }) => id === categoryId)

  if (!category) return <Navigate to="/judge/head-to-head" replace />

  return <Spinner key={category.id} category={category} />
}

export default JudgeHeadToHeadSpinPage
