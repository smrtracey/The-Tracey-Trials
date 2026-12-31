// Usage (from repo root): node server/src/scripts/exportLongGameVotes.js [username] [maxRound]
// Writes a player-safe HTML summary: the player's own votes and opponents only.
import fs from 'node:fs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { longGameSchedule } from '../data/longGameSchedule.js';
import { LongGameDecision } from '../models/LongGameDecision.js';

const username = (process.argv[2] ?? 'adriana').toLowerCase();
const maxRound = Number(process.argv[3] ?? 9);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const LABELS = {
  cooperate: { text: 'Cooperate', cls: 'coop', icon: '🤝' },
  betray: { text: 'Betray', cls: 'betray', icon: '🗡️' },
  'no vote': { text: 'No vote (counted as cooperate)', cls: 'none', icon: '⏳' },
};

await connectDatabase();
const decisions = await LongGameDecision.find({ username, roundNumber: { $lte: maxRound } }).lean();
const byRound = new Map(decisions.map((d) => [d.roundNumber, d]));

const rows = longGameSchedule
  .filter((r) => r.roundNumber <= maxRound)
  .map((round) => {
    const pair = round.matchups.find(([a, b]) => a === username || b === username);
    if (!pair) return { round, bye: true };
    const opponent = pair[0] === username ? pair[1] : pair[0];
    const d = byRound.get(round.roundNumber);
    return { round, opponent, choice: d?.choice ?? 'no vote', points: d?.awardedPoints ?? null };
  });

const counts = { cooperate: 0, betray: 0, 'no vote': 0 };
rows.forEach((r) => !r.bye && counts[r.choice]++);

const card = (r) => {
  const head = `<div class="rd">Week ${r.round.roundNumber}<small>${r.round.startDate} → ${r.round.endDate}</small></div>`;
  if (r.bye) return `<div class="card bye">${head}<div class="body"><b>Bye week</b></div></div>`;
  const l = LABELS[r.choice];
  const pts = r.points === null ? '' : `<div class="pts">+${r.points} pts</div>`;
  return `<div class="card ${l.cls}">${head}<div class="body"><div class="vs">vs <b>${cap(r.opponent)}</b></div><div class="vote">${l.icon} ${l.text}</div>${pts}</div></div>`;
};

const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${cap(username)} – The Long Game</title><style>
body{font-family:system-ui,sans-serif;background:#12141c;color:#eee;margin:0;padding:24px;max-width:760px;margin:auto}
h1{margin:0 0 4px}p.sub{color:#9aa;margin:0 0 20px}
.sum{display:flex;gap:10px;margin-bottom:20px}.sum div{flex:1;padding:12px;border-radius:10px;background:#1d2030;text-align:center}.sum b{display:block;font-size:26px}
.card{display:flex;border-radius:12px;margin-bottom:10px;background:#1d2030;overflow:hidden;border-left:6px solid #667}
.card.coop{border-color:#3ecf8e}.card.betray{border-color:#ff5a5f}.card.none{border-color:#f5b942}
.rd{padding:14px;width:130px;font-weight:700;background:#171a28}.rd small{display:block;font-weight:400;color:#8a93a6;font-size:11px;margin-top:4px}
.body{padding:14px;flex:1}.vs{color:#b8c0d0;margin-bottom:4px}.vote{font-size:18px;font-weight:700}.pts{color:#9aa;font-size:13px;margin-top:4px}
</style></head><body>
<h1>${cap(username)}'s votes</h1><p class="sub">The Long Game · Weeks 1–${maxRound}</p>
<div class="sum"><div><b>${counts.cooperate}</b>Cooperated</div><div><b>${counts.betray}</b>Betrayed</div><div><b>${counts['no vote']}</b>No vote</div></div>
${rows.map(card).join('\n')}
</body></html>`;

const out = `long-game-votes-${username}.html`;
fs.writeFileSync(out, html);
console.log(`Wrote ${out}`);
await mongoose.connection.close();
