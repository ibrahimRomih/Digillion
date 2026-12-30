import { suggestions, variants } from "../../packages/question-engine/suggest";
import {
  day,
  type Row,
  type Player,
  type View,
} from "../../packages/shared/index";
import { calendarSet } from "../../packages/question-engine/calendar";
import { match, score, type Q } from "../../packages/question-engine/index";
function grade(q: Q, input: string): Row {
  const a = match(q, input);
  return {
    question: q.text,
    category: q.category,
    input,
    canonical: a?.name,
    points: score(q, a?.name),
    explanation: a?.explanation,
  };
}
const key = "digillion.daily.";
let cards: Q[] = [];
let originalDeck = false;
export function dailySuggestions(index: number, input: string) {
  const q = cards[index];
  return q ? suggestions(variants(q), input) : [];
}
export function dailyMaximum() {
  return cards.reduce(
    (sum, q) => sum + Math.max(...q.answers.map((a) => score(q, a.name))),
    0,
  );
}
export function examples(index: number) {
  return cards[index]?.answers.map((a) => a.name) ?? [];
}
export function dailyView(
  user: Player,
  action: string,
  index: number,
  input: string,
  date: string,
): View {
  const today = day(),
    now = Date.now();
  const slot = key + today + "." + user.id;
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const name = localStorage.key(i);
    if (name?.startsWith(key) && !name.startsWith(key + today + "."))
      localStorage.removeItem(name);
  }
  let original = false;
  let rows: Row[] = [],
    deadline = 0;
  try {
    const save = JSON.parse(localStorage.getItem(slot) || "null");
    if (
      Array.isArray(save?.rows) &&
      save.rows.length <= 7 &&
      Number.isFinite(save.deadline)
    ) {
      original = save.mix !== 2;
      rows = save.rows;
      deadline = save.deadline;
    }
  } catch {
    localStorage.removeItem(slot);
  }
  if (date === today && action === "restart") {
    original = false;
    rows = [];
    deadline = 0;
    action = "next";
    index = 0;
  }
  if (cards[0]?.date !== today || originalDeck !== original) {
    cards = calendarSet(today, original);
    originalDeck = original;
  }
  if (
    date === today &&
    action === "next" &&
    index === rows.length &&
    index < 7 &&
    !deadline
  )
    deadline = now + 25000;
  if (
    deadline &&
    rows.length < 7 &&
    (now >= deadline ||
      (date === today && action === "answer" && index === rows.length))
  ) {
    rows.push(grade(cards[rows.length], now >= deadline ? "" : input.trim()));
    deadline = 0;
  }
  if (rows.length || deadline)
    localStorage.setItem(
      slot,
      JSON.stringify({ rows, deadline, mix: original ? 1 : 2 }),
    );
  const q = deadline ? cards[rows.length] : undefined;
  return {
    user,
    date: today,
    now,
    available: true,
    rows,
    deadline,
    question: q?.text,
    category: q?.category,
    admin: false,
    archive: [],
    board: [],
    streak: 0,
    longest: 0,
    community: 0,
  };
}
