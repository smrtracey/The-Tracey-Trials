import assert from 'node:assert/strict'
import test from 'node:test'
import { getPresentationVote, summarizePresentationVotes } from './longGamePresentation.js'

test('distinguishes deliberate, automatic, and missing votes', () => {
  assert.deepEqual(getPresentationVote('cooperate', false), { label: 'Cooperate', kind: 'cooperate' })
  assert.deepEqual(getPresentationVote('cooperate', true), { label: 'Auto-cooperate', kind: 'none' })
  assert.deepEqual(getPresentationVote('no vote', true), { label: 'No vote', kind: 'none' })
  assert.deepEqual(getPresentationVote(null, false), { label: 'Pending', kind: 'pending' })
})

test('counts votes without treating automatic or pending choices as deliberate', () => {
  const rounds = [{
    matchups: [
      { players: ['a', 'b'], choices: { a: 'cooperate', b: 'betray' } },
      { players: ['c', 'd'], choices: { c: 'no vote', d: null } },
      { players: ['e', 'f'], choices: { e: 'cooperate', f: 'cooperate' }, autoCooperate: { e: true } },
    ],
  }]

  assert.deepEqual(summarizePresentationVotes(rounds), { cooperate: 2, betray: 1, noVote: 2 })
})
