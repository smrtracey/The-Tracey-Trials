import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { shuffle } from '../lib/logoQuiz'
import { winnerOf } from '../lib/headToHeadChallenges'
import { TRIVIA_GAMES } from '../lib/triviaGames'
import './JudgePresentationPage.css'
import './JudgeHeadToHeadPage.css'

const WIN_SCORE = 5

function TriviaGame({ game }) {
  const [names, setNames] = useState(['Player 1', 'Player 2'])
  const [scores, setScores] = useState([0, 0])
  const [deck, setDeck] = useState(() => shuffle(game.rounds))
  const [index, setIndex] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const [isPeeking, setIsPeeking] = useState(false)
  const { prompt, image, answer, link } = deck[index]
  const winner = winnerOf(scores, WIN_SCORE)
  const isSuddenDeath = scores[0] === scores[1] && scores[0] >= WIN_SCORE
  const playerName = (player) => names[player].trim() || `Player ${player + 1}`

  function nextRound() {
    if (index === deck.length - 1) {
      setDeck(shuffle(game.rounds))
      setIndex(0)
    } else {
      setIndex(index + 1)
    }
    setIsRevealed(false)
    setIsPeeking(false)
  }

  function givePoint(...players) {
    const next = scores.map((score, player) => (players.includes(player) ? score + 1 : score))
    setScores(next)
    // The winning answer stays on screen.
    if (winnerOf(next, WIN_SCORE) < 0) nextRound()
  }

  function playAgain() {
    setScores([0, 0])
    nextRound()
  }

  const [first, second] = game.title

  return (
    <main className="finale-presentation head-to-head">
      <header className="finale-masthead">
        <span><b>TT</b> &nbsp; The Tracey Trials</span>
        <Link to="/judge/head-to-head/trivia">← Back to the wheel</Link>
      </header>
      <h1 className="head-to-head-heading">{first} <em>{second}.</em></h1>
      <p className="finale-subtitle">{game.instruction} First to {WIN_SCORE} wins.</p>
      <div className="head-to-head-scores">
        {names.map((name, player) => (
          <div key={player} className="head-to-head-score">
            <input
              aria-label={`Player ${player + 1} name`}
              value={name}
              onFocus={(event) => event.target.select()}
              onChange={(event) => setNames(names.map((old, other) => (other === player ? event.target.value : old)))}
            />
            <strong aria-label={`${playerName(player)} score`}>{scores[player]}</strong>
          </div>
        ))}
      </div>
      {isSuddenDeath && (
        <p className="head-to-head-sudden" role="alert">
          {scores[0]}–{scores[1]}: sudden death! Keep going until someone gets one wrong.
        </p>
      )}
      {image ? (
        <img className="head-to-head-flag" src={image} alt={isRevealed ? `Flag of ${answer}` : 'Mystery flag'} />
      ) : (
        <p className="head-to-head-prompt">{prompt}</p>
      )}
      {game.isHostOnly && !isRevealed && (
        <div className="head-to-head-peek">
          <button type="button" onClick={() => setIsPeeking(!isPeeking)}>
            {isPeeking ? 'Hide song' : 'Show song to host (players look away!)'}
          </button>
          {isPeeking && (
            <p>
              Play: <b>{answer}</b> &nbsp;
              <a href={link} target="_blank" rel="noreferrer">Open in Spotify</a>
            </p>
          )}
        </div>
      )}
      <div className="head-to-head-result" role="status">
        {isRevealed && (
          <div className="head-to-head-pick">
            <strong>{answer}</strong>
            {winner >= 0 && <span>{playerName(winner)} wins {scores[winner]}–{scores[1 - winner]}!</span>}
          </div>
        )}
      </div>
      <div className="head-to-head-actions">
        {!isRevealed && (
          <button type="button" className="head-to-head-spin" onClick={() => setIsRevealed(true)}>
            Reveal answer
          </button>
        )}
        {isRevealed && winner < 0 && (
          <>
            {names.map((_, player) => (
              <button key={player} type="button" className="head-to-head-spin" onClick={() => givePoint(player)}>
                {game.award ?? 'Point to'} {playerName(player)}
              </button>
            ))}
            <button type="button" className="head-to-head-spin" onClick={() => givePoint(0, 1)}>
              {game.both ?? 'Both got it'}
            </button>
            <button type="button" className="head-to-head-spin head-to-head-skip" onClick={nextRound}>
              No point
            </button>
          </>
        )}
        {winner >= 0 && (
          <button type="button" className="head-to-head-spin" onClick={playAgain}>Play again</button>
        )}
      </div>
    </main>
  )
}

function JudgeTriviaGamePage() {
  const { gameId } = useParams()

  if (!Object.hasOwn(TRIVIA_GAMES, gameId)) return <Navigate to="/judge/head-to-head/trivia" replace />

  return <TriviaGame key={gameId} game={TRIVIA_GAMES[gameId]} />
}

export default JudgeTriviaGamePage
