const toChallenges = (entries) => entries.map(([name, description, gamePath]) => ({ name, description, gamePath }))

export const HEAD_TO_HEAD_CATEGORIES = [
  {
    id: 'trivia',
    name: 'Trivia',
    icon: '🧠',
    challenges: toChallenges([
      ['Buzzer Battle', 'First to 5 correct general knowledge answers.', '/judge/head-to-head/trivia/buzzer-battle'],
      ['Closest Guess', 'Both guess a number, such as the height of the Eiffel Tower. First to 5.', '/judge/head-to-head/trivia/closest-guess'],
      ['Name That Tune', 'First to identify a song from the intro. First to 5.', '/judge/head-to-head/trivia/name-that-tune'],
      ['Movie Quote', 'Name the film from the quote. First to 5.', '/judge/head-to-head/trivia/movie-quote'],
      ['Flag Face-Off', 'Identify country flags. First to 5.', '/judge/head-to-head/trivia/flag-face-off'],
      ['Emoji Decoder', 'Guess the film or song from emojis. First to 5.', '/judge/head-to-head/trivia/emoji-decoder'],
      ['Logo Quiz', 'Name the brand from a cropped logo.', '/judge/head-to-head/trivia/logo-quiz'],
    ]),
  },
  {
    id: 'physical',
    name: 'Physical',
    icon: '💪',
    challenges: toChallenges([
      ['Flamingo', 'Stand on one leg with eyes closed the longest.'],
      ['Plank-Off', 'Hold a plank the longest.'],
      ['Wall Sit', 'Last one sitting wins.'],
      ['Thumb War', 'Best of 3.'],
      ['Balloon Keep-Up', 'Keep your balloon in the air the longest, using only your head.'],
      ['Book Balance', 'Walk a course with a book on your head.'],
      ['Arm Hold', 'Hold a full water bottle straight out the longest.'],
    ]),
  },
  {
    id: 'skill',
    name: 'Skill',
    icon: '🎯',
    challenges: toChallenges([
      ['Bottle Flip', 'First to land 3.'],
      ['Card Tower', 'Tallest tower in 2 minutes.'],
      ['Paper Plane', 'Longest flight.'],
      ['One-Hand Knot', 'First to tie a shoelace knot using only one hand.'],
      ['Chopstick Transfer', 'Move the most rice in 30 seconds.'],
      ['Blind Drawing', 'Draw an animal blindfolded. A judge picks the best.'],
    ]),
  },
  {
    id: 'words',
    name: 'Words & Wits',
    icon: '🗣️',
    challenges: toChallenges([
      ['Tongue Twister', 'Most clean repetitions in a row.'],
      ['Word Chain', 'Each word starts with the last letter of the previous one.'],
      ['Backwards Spelling', 'Spell words backwards. Best of 3.'],
      ['Anagram Race', 'First to unscramble 3 words.'],
      ['Just a Minute', 'Talk on a topic without pausing or repeating. Longest wins.'],
      ['Memory List', '"I went to the shop and bought…" until someone slips.'],
      ['21', 'Count in turns, saying up to 3 numbers. Whoever says 21 loses.'],
    ]),
  },
  {
    id: 'performance',
    name: 'Performance',
    icon: '🎭',
    challenges: toChallenges([
      ['Staring Contest', 'First to blink loses.'],
      ["Don't Laugh", 'Take 30 seconds each trying to crack the other.'],
      ['Charades Race', 'Act out 3 prompts. Fastest time wins.'],
      ['Lip Sync Battle', 'The crowd votes.'],
      ['Dance-Off', '30 seconds each.'],
      ['Hum It', 'Most songs guessed by a teammate in 60 seconds.'],
    ]),
  },
]

// The rotation that brings the middle of a slice to the top, after at least four more full turns.
export function wheelRotation(previous, index, count) {
  const completedTurns = previous - (previous % 360)
  const offset = 360 - (index + 0.5) * (360 / count)
  return completedTurns + 5 * 360 + offset
}

// A tie at or past the target has no winner, so play carries on until one player pulls ahead.
export function winnerOf([first, second], target) {
  if (first === second || Math.max(first, second) < target) return -1
  return first > second ? 0 : 1
}

// Skips the current challenge so every spin lands somewhere new.
export function pickChallenge(challenges, current, random = Math.random) {
  const options = challenges.filter((challenge) => challenge !== current)
  return options[Math.floor(random() * options.length)]
}
