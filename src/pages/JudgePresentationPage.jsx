import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { fetchJudgeLeaderboard, fetchJudgeLongGameRounds } from '../lib/api'
import { getPresentationVote, summarizePresentationVotes } from '../lib/longGamePresentation'
import './JudgePresentationPage.css'

// These are the requested presentation figures, not live submission counts.
const PRESENTATION_SUBMISSIONS = { total: 104, lastFiveDays: 19 }

const dateFormatter = new Intl.DateTimeFormat('en-IE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatRoundDate(value) {
  return dateFormatter.format(new Date(`${value}T12:00:00Z`))
}

function RoundSlide({ round, names, roundCount }) {
  return (
    <>
      <div className="finale-round-header">
        <div>
          <p className="finale-eyebrow">The Long Game / Round {round.roundNumber} of {roundCount}</p>
          <h2>Round <em>{String(round.roundNumber).padStart(2, '0')}.</em></h2>
        </div>
        <p className="finale-round-date">{formatRoundDate(round.startDate)} – {formatRoundDate(round.endDate)}</p>
      </div>
      <div className="finale-matchups">
        {round.matchups.map((matchup, index) => (
          <article className="finale-matchup" key={matchup.matchupKey}>
            <div className="finale-matchup-title">Match {index + 1}</div>
            {matchup.players.map((username) => {
              const vote = getPresentationVote(matchup.choices[username], matchup.autoCooperate?.[username])
              const points = matchup.points[username]
              return (
                <div className="finale-player" key={username}>
                  <span className="finale-player-name">{names[username] ?? username}</span>
                  <span className={`finale-vote finale-vote--${vote.kind}`}>{vote.label}</span>
                  <span className="finale-points">{points == null ? '—' : `+${points}`}</span>
                </div>
              )
            })}
          </article>
        ))}
      </div>
      <div className="finale-round-foot">
        <span>Bye this round: <strong>{names[round.byeUsername] ?? round.byeUsername}</strong></span>
        <span>Points shown are for this matchup.</span>
      </div>
    </>
  )
}

function JudgePresentationPage() {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    let active = true

    Promise.all([fetchJudgeLongGameRounds(token), fetchJudgeLeaderboard(token)])
      .then(([roundsData, leaderboardData]) => {
        if (!Array.isArray(roundsData?.rounds) || !Array.isArray(leaderboardData?.leaderboard)) {
          throw new Error('The presentation data is incomplete.')
        }
        if (active) {
          setData({
            rounds: roundsData.rounds,
            names: Object.fromEntries(leaderboardData.leaderboard.map((entry) => [entry.username, entry.displayName])),
          })
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message)
      })

    return () => { active = false }
  }, [token, attempt])

  const slideCount = data ? data.rounds.length + 3 : 0

  useEffect(() => {
    if (!data) return undefined

    function handleKeyDown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"]')) return

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault()
        setCurrentSlide((current) => Math.min(current + 1, slideCount - 1))
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault()
        setCurrentSlide((current) => Math.max(current - 1, 0))
      } else if (event.key === 'Home') {
        event.preventDefault()
        setCurrentSlide(0)
      } else if (event.key === 'End') {
        event.preventDefault()
        setCurrentSlide(slideCount - 1)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [data, slideCount])

  useEffect(() => {
    document.getElementById('root')?.scrollTo(0, 0)
  }, [currentSlide])

  function retry() {
    setError('')
    setAttempt((current) => current + 1)
  }

  if (!data) {
    return (
      <main className="app-shell">
        <section className="screen-card">
          <Link to="/judge">← Back to dashboard</Link>
          {error ? (
            <>
              <div className="error-banner" role="alert">{error}</div>
              <button type="button" className="button" onClick={retry}>Try again</button>
            </>
          ) : <p>Loading presentation…</p>}
        </section>
      </main>
    )
  }

  const counts = summarizePresentationVotes(data.rounds)
  const slides = [
    <div key="rules">
      <p className="finale-eyebrow">Before we begin</p>
      <h2>Trust. Betrayal.<br /><em>And the occasional silence.</em></h2>
      <p className="finale-subtitle">Each round, every matchup comes down to two choices. We’ll reveal each contestant’s recorded decision and the points awarded.</p>
      <div className="finale-chips">
        <span>Cooperate + cooperate: 1 / 1</span>
        <span>Betray + cooperate: 3 / 0</span>
        <span>Betray + betray: 0 / 0</span>
      </div>
      <p className="finale-note">A missed vote is shown as “No vote” and is counted as cooperation for scoring. A dash means a result was not recorded.</p>
    </div>,
    ...data.rounds.map((round) => (
      <RoundSlide key={round.roundNumber} round={round} names={data.names} roundCount={data.rounds.length} />
    )),
    <div key="choices">
      <p className="finale-eyebrow">The numbers behind the game</p>
      <h2>Choices were <em>made.</em></h2>
      <p className="finale-subtitle">Every recorded decision across the Long Game.</p>
      <div className="finale-stats">
        <div className="finale-stat"><strong>{counts.cooperate}</strong><span>Cooperate</span><small>Deliberate cooperation</small></div>
        <div className="finale-stat"><strong>{counts.betray}</strong><span>Betray</span><small>Deliberate betrayals</small></div>
        <div className="finale-stat"><strong>{counts.noVote}</strong><span>No vote / automatic</span><small>Counted as cooperation for scoring</small></div>
      </div>
    </div>,
    <div key="submissions">
      <p className="finale-eyebrow">Meanwhile, in the submissions</p>
      <h2>The final <em>rush.</em></h2>
      <p className="finale-subtitle">The competition may have been winding down. The submissions clearly weren’t.</p>
      <div className="finale-stats finale-stats--two">
        <div className="finale-stat"><strong>{PRESENTATION_SUBMISSIONS.total}</strong><span>submissions overall</span><small>Across the competition</small></div>
        <div className="finale-stat"><strong>{PRESENTATION_SUBMISSIONS.lastFiveDays}</strong><span>Last 5 days</span><small>The final stretch</small></div>
      </div>
    </div>,
  ]

  return (
    <main className="finale-presentation">
      <header className="finale-masthead">
        <span><b>TT</b> &nbsp; The Tracey Trials</span>
        <Link to="/judge">← Back to dashboard</Link>
      </header>
      <div className="finale-content" aria-live="polite">
        {slides.map((slide, index) => (
          <section
            key={slide.key}
            className={`finale-slide${index === currentSlide ? ' is-active' : ''}`}
            aria-hidden={index !== currentSlide}
          >
            {slide}
          </section>
        ))}
      </div>
      <nav className="finale-controls" aria-label="Presentation controls">
        <div className="finale-progress" style={{ width: `${((currentSlide + 1) / slideCount) * 100}%` }} />
        <div className="finale-control-info">
          {String(currentSlide + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
          <span className="finale-hint"> &nbsp; · &nbsp; Use left / right arrow keys</span>
        </div>
        <div className="finale-buttons">
          <button type="button" onClick={() => setCurrentSlide((current) => current - 1)} disabled={currentSlide === 0}>Previous</button>
          <button type="button" className="finale-next" onClick={() => setCurrentSlide((current) => current + 1)} disabled={currentSlide === slideCount - 1}>Next</button>
        </div>
      </nav>
    </main>
  )
}

export default JudgePresentationPage
