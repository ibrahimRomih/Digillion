import { normalize, type Q } from "./index.ts";

export function variants(q: Q) {
  return q.answers.map((a) => [a.name, ...a.aliases, ...a.typos]);
}

// Count adjacent transpositions as one typing mistake.
function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => i || j),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        cost = Math.min(cost, rows[i - 2][j - 2] + 1);
      rows[i][j] = cost;
    }
  return rows[a.length][b.length];
}

export function suggestions(
  groups: string[][],
  input: string,
  used: string[] = [],
) {
  const key = normalize(input);
  if (key.length < 3 || key.length > 80) return [];
  const numeric = /^\d+$/.test(key);
  const hits: { name: string; rank: number }[] = [];
  for (const group of groups) {
    const name = group[0];
    if (used.includes(name)) continue;
    let rank = Infinity;
    for (const option of group) {
      const word = normalize(option);
      if (word === key) return [];
      if (word.startsWith(key)) rank = Math.min(rank, word.length - key.length);
      else if (numeric) {
        if (/^\d+$/.test(word) && word.length === key.length)
          rank = Math.min(rank, 100 + Math.abs(Number(word) - Number(key)));
      } else if (word.includes(key))
        rank = Math.min(rank, 100 + word.indexOf(key));
      else if (key.length >= 4) {
        const limit = key.length >= 10 ? 3 : key.length >= 6 ? 2 : 1;
        if (Math.abs(word.length - key.length) > limit) continue;
        const edits = distance(key, word);
        if (edits <= limit) rank = Math.min(rank, 200 + edits);
      }
    }
    if (Number.isFinite(rank)) hits.push({ name, rank });
  }
  return hits
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name))
    .map((x) => x.name);
}
export function yearFact(input: string) {
  if (!/^\d{4}$/.test(input.trim())) return "";
  const year = Number(input);
  if (year < 1000) return "";
  const weekday = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][new Date(Date.UTC(year, 0, 1)).getUTCDay()];
  return "January 1, " + year + " was a " + weekday + ".";
}
