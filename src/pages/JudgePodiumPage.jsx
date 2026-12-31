import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import celebrationSound from '../assets/podium-celebration.mp3'
import { useAuth } from '../hooks/useAuth'
import { fetchJudgeLeaderboard } from '../lib/api'
import './JudgePresentationPage.css'
import './JudgePodiumPage.css'

function JudgePodiumPage() {
  const { token } = useAuth()
  const [podium, setPodium] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [revealed, setRevealed] = useState(1)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [soundError, setSoundError] = useState('')
  const soundRef = useRef(null)

  useEffect(() => {
    let active = true

    fetchJudgeLeaderboard(token)
      .then((data) => {
        if (!Array.isArray(data?.leaderboard)) {
          throw new Error('The leaderboard data is incomplete.')
        }
        if (data.leaderboard.length < 3) {
          throw new Error('At least three contestants are needed for the top three reveal.')
        }

        const topThree = data.leaderboard.slice(0, 3)
        if (topThree.some((entry) => !entry || typeof entry.displayName !== 'string' || !Number.isFinite(entry.longGamePoints))) {
          throw new Error('The top three leaderboard entries are incomplete.')
        }
        if (active) setPodium(topThree)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message)
      })

    return () => { active = false }
  }, [token, attempt])

  function retry() {
    setError('')
    setAttempt((current) => current + 1)
  }

  function playCelebration() {
    const sound = soundRef.current
    if (!sound) {
      setSoundError('Celebration sound is unavailable.')
      return
    }
    setSoundError('')
    sound.currentTime = 0
    sound.play().catch(() => {
      setSoundError('Could not play the celebration sound. Check your audio and try again.')
    })
  }

  function revealNext() {
    if (revealed === 2 && soundEnabled) playCelebration()
    setRevealed((current) => Math.min(current + 1, 3))
  }

  function toggleSound() {
    if (soundEnabled) {
      soundRef.current?.pause()
      setSoundError('')
    }
    setSoundEnabled(!soundEnabled)
  }

  if (!podium) {
    return (
      <main className="app-shell">
        <section className="screen-card">
          <Link to="/judge">← Back to dashboard</Link>
          {error ? (
            <>
              <div className="error-banner" role="alert">{error}</div>
              <button type="button" className="button" onClick={retry}>Try again</button>
            </>
          ) : <p>Loading the latest leaderboard…</p>}
        </section>
      </main>
    )
  }

  const places = [
    { label: '3rd place', medal: 'bronze', number: 3, entry: podium[2] },
    { label: '2nd place', medal: 'silver', number: 2, entry: podium[1] },
    { label: '1st place', medal: 'gold', number: 1, entry: podium[0] },
  ]
  const nextLabel = revealed === 1 ? 'Reveal 2nd place' : 'Reveal 1st place'

  return (
    <main className="finale-presentation podium-reveal">
      <audio
        ref={soundRef}
        src={celebrationSound}
        preload="auto"
        onError={() => setSoundError('Celebration sound is unavailable.')}
      />
      <div className={`podium-confetti${revealed === 3 ? ' podium-confetti--winner' : ''}`} key={revealed} aria-hidden="true">
        {Array.from({ length: revealed === 3 ? 64 : 20 }, (_, index) => (
          <span
            key={index}
            style={{
              '--confetti-x': `${(index * 47 + 3) % 100}%`,
              '--confetti-drift': `${((index % 5) - 2) * 32}px`,
              '--confetti-delay': `${(index % (revealed === 3 ? 16 : 6)) * 90}ms`,
            }}
          />
        ))}
        {revealed === 3 && Array.from({ length: 12 }, (_, index) => (
          <i
            className="podium-sparkle"
            key={`sparkle-${index}`}
            style={{
              '--sparkle-x': `${(index * 37 + 8) % 100}%`,
              '--sparkle-y': `${(index * 29 + 10) % 75}%`,
              '--sparkle-delay': `${(index % 6) * 160}ms`,
            }}
          >✦</i>
        ))}
      </div>
      <header className="finale-masthead">
        <span><b>TT</b> &nbsp; The Tracey Trials</span>
        <Link to="/judge">← Back to dashboard</Link>
      </header>
      <div className="finale-content">
        <section className="finale-slide is-active">
          <p className="finale-eyebrow">The Tracey Trials / Final standings</p>
          <h1 className="podium-reveal-heading">The top <em>three.</em></h1>
          <p className="finale-subtitle">The leaderboard, revealed one place at a time.</p>
          <div className="podium-reveal-cards" aria-live="polite">
            {places.slice(0, revealed).reverse().map(({ label, medal, number, entry }) => (
              <article className={`podium-reveal-card podium-reveal-card--${medal}`} key={label}>
                <span className="podium-medal" aria-hidden="true">{number}</span>
                <div className="podium-reveal-identity">
                  <p className="podium-reveal-place">{label} · {medal}</p>
                  <h2>{entry.displayName}</h2>
                </div>
                <p className="podium-reveal-score">
                  <strong>{entry.longGamePoints}</strong> {entry.longGamePoints === 1 ? 'point' : 'points'}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
      <nav className="finale-controls" aria-label="Podium reveal controls">
        <div className="finale-progress" style={{ width: `${(revealed / 3) * 100}%` }} />
        <span className="finale-control-info">{revealed} / 3 places revealed</span>
        {soundError && <span className="podium-sound-error" role="alert">{soundError}</span>}
        <div className="finale-buttons">
          <button type="button" onClick={toggleSound} aria-pressed={soundEnabled}>
            Sound {soundEnabled ? 'on' : 'off'}
          </button>
          {revealed === 3 && soundEnabled && (
            <button type="button" onClick={playCelebration}>Play applause</button>
          )}
          <button
            type="button"
            className="finale-next"
            onClick={revealNext}
            disabled={revealed === 3}
          >
            {revealed === 3 ? 'All places revealed' : nextLabel}
          </button>
        </div>
      </nav>
    </main>
  )
}

export default JudgePodiumPage
