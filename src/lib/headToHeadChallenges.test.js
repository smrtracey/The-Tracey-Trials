import assert from 'node:assert/strict'
import test from 'node:test'
import { pickChallenge, wheelRotation, winnerOf } from './headToHeadChallenges.js'

test('a game is won only by being ahead with at least the target score', () => {
  assert.equal(winnerOf([4, 2], 5), -1)
  assert.equal(winnerOf([5, 4], 5), 0)
  assert.equal(winnerOf([5, 5], 5), -1)
  assert.equal(winnerOf([6, 6], 5), -1)
  assert.equal(winnerOf([6, 7], 5), 1)
})

test('the wheel keeps turning forwards and stops with the chosen slice at the top', () => {
  let rotation = 0

  for (const index of [0, 9, 9, 3]) {
    const next = wheelRotation(rotation, index, 10)

    assert.ok(next - rotation >= 4 * 360)
    assert.equal((next + (index + 0.5) * 36) % 360, 0)
    rotation = next
  }
})

test('a redraw never repeats the current challenge and can reach every other one', () => {
  const challenges = [{ name: 'a' }, { name: 'b' }, { name: 'c' }]

  assert.equal(pickChallenge(challenges, challenges[0], () => 0), challenges[1])
  assert.equal(pickChallenge(challenges, challenges[0], () => 0.999), challenges[2])
  assert.equal(pickChallenge(challenges, undefined, () => 0), challenges[0])
})
