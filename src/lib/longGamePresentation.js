export function getPresentationVote(choice, autoCooperate) {
  if (choice == null) return { label: 'Pending', kind: 'pending' }
  if (choice === 'no vote') return { label: 'No vote', kind: 'none' }
  if (choice === 'cooperate' && autoCooperate) return { label: 'Auto-cooperate', kind: 'none' }
  if (choice === 'cooperate') return { label: 'Cooperate', kind: 'cooperate' }
  if (choice === 'betray') return { label: 'Betray', kind: 'betray' }

  return { label: 'Unknown choice', kind: 'pending' }
}

export function summarizePresentationVotes(rounds) {
  const counts = { cooperate: 0, betray: 0, noVote: 0 }

  for (const round of rounds) {
    for (const matchup of round.matchups) {
      for (const username of matchup.players) {
        const { kind } = getPresentationVote(
          matchup.choices[username],
          matchup.autoCooperate?.[username],
        )
        if (kind === 'cooperate') counts.cooperate += 1
        if (kind === 'betray') counts.betray += 1
        if (kind === 'none') counts.noVote += 1
      }
    }
  }

  return counts
}
