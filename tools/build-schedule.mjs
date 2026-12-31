// Turns the curated lists in words/ into the ordered schedule the game plays.
//
//   npm run words            rebuild src/data/schedule.json
//   npm run words:status     show how many days are left before words repeat
//
// Days that have already been played (and today) never move. After them, words
// keep their place unless rejected, and newly added words go to the back.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const FIRST_DATE = "2027-01-01";
const OUT = "src/data/schedule.json";
const LENGTHS = [5, 6, 7];
const DAY = 86_400_000;

const lines = (file) =>
  existsSync(file) ? readFileSync(file, "utf8").split(/\s+/).filter(Boolean) : [];

/** Stable pseudo-random order: the same word always gets the same sort key. */
const hash = (word) => {
  let h = 2166136261;
  for (const c of `orðla:${word}`) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
};
const shuffled = (words) => [...words].sort((a, b) => hash(a) - hash(b));

const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : null;
const first = previous?.firstDate ?? FIRST_DATE;
const elapsed = Math.floor((Date.now() - Date.parse(first)) / DAY) + 1;

if (process.argv.includes("--status")) {
  for (const n of LENGTHS) {
    const left = previous[n].length - Math.max(0, elapsed);
    const end = new Date(Date.parse(first) + previous[n].length * DAY);
    console.log(`${n} stafir: ${previous[n].length} orð, ${left} dagar eftir, dugar til ${end.toISOString().slice(0, 10)}`);
  }
  process.exit();
}

const rejected = new Set(lines("words/rejected.txt"));
const themes = JSON.parse(readFileSync("src/data/themes.json", "utf8"));
const themed = new Set(Object.values(themes).flatMap((day) => Object.values(day)));
const schedule = { firstDate: first };

for (const n of LENGTHS) {
  const usable = (words) => words.filter((w) => !rejected.has(w) && !themed.has(w));
  const fresh = usable(lines(`words/${n}.txt`));
  const used = usable(lines(`words/${n}-used-2022-2026.txt`));
  const approved = new Set([...fresh, ...used]);

  const played = previous ? previous[n].slice(0, Math.max(0, elapsed)) : [];
  const kept = previous ? previous[n].slice(played.length).filter((w) => approved.has(w)) : [];
  const order = [...played, ...kept];
  const seen = new Set(order);
  // Words from the old rotation come last: regulars have seen them a dozen times.
  for (const w of [...shuffled(fresh), ...shuffled(used)]) {
    if (!seen.has(w)) order.push(w);
    seen.add(w);
  }
  schedule[n] = order;
  console.log(`${n} stafir: ${order.length} orð`);
}
writeFileSync(OUT, JSON.stringify(schedule, null, 1) + "\n");
