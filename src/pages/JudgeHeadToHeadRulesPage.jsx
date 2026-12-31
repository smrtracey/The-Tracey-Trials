import { Link } from 'react-router-dom'
import './JudgePresentationPage.css'
import './JudgeHeadToHeadPage.css'

const ROUNDS = [
  'The challenger may choose the category and the game.',
  'The challenger may choose the category. The game is randomised.',
  'Both the category and the game are randomised.',
]

const RULES = [
  'You may not challenge the people in the top 3 positions.',
  'Wager a maximum of 20 points.',
  'If the challenger loses, they cannot make another challenge in that round.',
  'If the challenger wins their first game, they may make 1 more challenge in that round.',
  'You cannot target the same person twice in the same round.',
  'A player may decline 1 challenge per round.',
]

function JudgeHeadToHeadRulesPage() {
  return (
    <main className="finale-presentation head-to-head head-to-head-rules">
      <header className="finale-masthead">
        <span><b>TT</b> &nbsp; The Tracey Trials</span>
        <Link to="/judge">← Back to dashboard</Link>
      </header>
      <h1 className="head-to-head-heading">The <em>Rules</em></h1>
      <ol className="head-to-head-rounds">
        {ROUNDS.map((round, index) => (
          <li key={round}>
            <h2>Round {index + 1}</h2>
            <p>{round}</p>
          </li>
        ))}
      </ol>
      <ul className="head-to-head-rule-list">
        {RULES.map((rule) => <li key={rule}>{rule}</li>)}
      </ul>
      <Link className="head-to-head-spin" to="/judge/head-to-head">Let&apos;s play</Link>
    </main>
  )
}

export default JudgeHeadToHeadRulesPage
