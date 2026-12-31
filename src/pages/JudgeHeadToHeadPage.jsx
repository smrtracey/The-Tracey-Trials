import { Link } from 'react-router-dom'
import { HEAD_TO_HEAD_CATEGORIES } from '../lib/headToHeadChallenges'
import './JudgePresentationPage.css'
import './JudgeHeadToHeadPage.css'

function JudgeHeadToHeadPage() {
  return (
    <main className="finale-presentation head-to-head head-to-head-menu">
      <header className="finale-masthead">
        <span><b>TT</b> &nbsp; The Tracey Trials</span>
        <Link to="/judge">← Back to dashboard</Link>
        <Link to="/judge/head-to-head/rules">Rules</Link>
      </header>
      <h1 className="head-to-head-heading">Head to <em>Head</em></h1>
      <div className="head-to-head-cards">
        {HEAD_TO_HEAD_CATEGORIES.map((category) => (
          <section className="head-to-head-card" key={category.id}>
            <h2>
              <Link className="head-to-head-category" to={`/judge/head-to-head/${category.id}`}>
                <span className="head-to-head-icon" aria-hidden="true">{category.icon}</span>
                {category.name}
              </Link>
            </h2>
            <ul className="head-to-head-games">
              {category.challenges.map((challenge) => (
                <li key={challenge.name}>
                  <Link to={`/judge/head-to-head/${category.id}?game=${encodeURIComponent(challenge.name)}`}>
                    {challenge.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}

export default JudgeHeadToHeadPage
