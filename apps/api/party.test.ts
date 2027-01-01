import { it, expect, vi } from "vitest";
import { deck, view, createRoom, act, advance } from "./party.ts";
function start() {
  const r = createRoom("ABCDEF", { id: "a", name: "A", hearts: 3 }, deck());
  r.players.push({ id: "b", name: "B", hearts: 3 });
  act(r, "a", "start", 0, 0, r.match);
  advance(r, 3500);
  return r;
}
it("shares the exact clock, hides answers and locks a single entry", () => {
  const r = start();
  const a = view(r, "a", 4000),
    b = view(r, "b", 4300);
  expect(a.question).toBe(b.question);
  expect(a.until).toBe(b.until);
  expect(a.example).toBeUndefined();
  act(r, "a", "answer", 5000, 0, r.match, r.cards[0].example);
  const after = view(r, "b", 6000);
  expect(after.players[0].answer).toBeUndefined();
  expect(after.players[0].result).toBeUndefined();
  expect(() => act(r, "a", "answer", 7000, 0, r.match, "changed")).toThrow();
  expect(() => act(r, "b", "start", 7000, 0, r.match)).toThrow();
  expect(() => act(r, "a", "answer", 7200, 1, r.match)).toThrow();
});
it("charges one heart for timeouts and never double deducts", () => {
  const r = start();
  act(r, "b", "answer", 28499, 0, r.match, r.cards[0].example);
  expect(() =>
    act(r, "a", "answer", 28500, 0, r.match, r.cards[0].example),
  ).toThrow();
  advance(r, 29999);
  expect(r.players.map((x) => x.hearts)).toEqual([2, 3]);
  expect(r.players[0].result).toBe("Time up");
  advance(r, 33000);
  expect(r.round).toBe(1);
  expect(() => act(r, "a", "answer", 33001, 0, r.match, "stale")).toThrow();
});
it("eliminates the host under the same rules and stops with a winner", () => {
  const r = start();
  for (let i = 0; i < 3; i++) {
    const now = r.until - 1000;
    expect(() => act(r, "a", "answer", now, i, r.match, "wrong")).toThrow(
      "Try again",
    );
    act(r, "b", "answer", now, i, r.match, r.cards[i].example);
    advance(r, r.until);
    advance(r, r.until);
  }
  expect(r.phase).toBe("finished");
  expect(view(r, "a", r.until).winners).toEqual(["B"]);
});
it("awards equal results without speed tiebreaks", () => {
  const r = start();
  for (let i = 0; i < 7; i++) {
    act(r, "a", "answer", r.until - 20000, i, r.match, r.cards[i].example);
    act(r, "b", "answer", r.until - 1, i, r.match, r.cards[i].example);
    advance(r, r.until);
  }
  expect(view(r, "b", 0).winners).toEqual(["A", "B"]);
});
it("handles simultaneous elimination as a draw", () => {
  const r = start();
  advance(r, 200000);
  expect(r.phase).toBe("finished");
  expect(view(r, "b", 200000).winners).toEqual([]);
});
it("has a valid example for each daily question", () => {
  for (const q of deck()) expect(q.accept(q.example)).toBe(true);
});
function ring() {
  const r = createRoom("RING01", { id: "one", name: "One", hearts: 3 }, deck());
  r.mode = "ring";
  r.players.push(
    { id: "two", name: "Two", hearts: 3 },
    { id: "three", name: "Three", hearts: 3 },
  );
  act(r, "one", "start", 0, 0, r.match);
  advance(r, 3500);
  return r;
}
it("only targets the active seat, retries, then shoots once at zero", () => {
  const r = ring(),
    i = view(r, "one", 4000).active;
  const active = r.players[i],
    next = r.players[(i + 1) % 3];
  expect(() =>
    act(r, next.id, "answer", 4000, 0, r.match, r.cards[0].example),
  ).toThrow("Wait for your turn");
  expect(() => act(r, active.id, "answer", 4100, 0, r.match, "wrong")).toThrow(
    "Try again",
  );
  advance(r, 28499);
  expect(active.hearts).toBe(3);
  advance(r, 28500);
  advance(r, 29999);
  expect(active.hearts).toBe(2);
  expect(next.hearts).toBe(3);
  advance(r, 31500);
  expect(view(r, "one", 31500).active).toBe((i + 1) % 3);
  act(r, next.id, "answer", 31501, 1, r.match, r.cards[1].example);
  expect(next.result).toBe("Correct");
  expect(next.hearts).toBe(3);
});
it("passes a single prompt clockwise, rejects repeats and changes only on a miss", () => {
  const r = ring();
  const q = r.cards[0],
    answers = q.variants!;
  for (let i = 0; i < 3; i++) {
    const id = r.ring!.order[i];
    expect(view(r, id, 0).question).toBe(q.text);
    act(r, id, "answer", r.until - 5000, i, r.match, answers[i][0]);
    expect(view(r, id, 0).example).toBeUndefined();
    advance(r, r.until);
  }
  const first = r.ring!.order[0];
  expect(view(r, first, 0).players[view(r, first, 0).active].me).toBe(true);
  expect(() =>
    act(
      r,
      first,
      "answer",
      r.until - 5000,
      3,
      r.match,
      answers[0][0].toUpperCase(),
    ),
  ).toThrow("Already used");
  advance(r, r.until);
  advance(r, r.until);
  expect(view(r, first, 0).cycle).toBe(2);
  expect(view(r, first, 0).used).toEqual([]);
});
it("advances when the last answer is taken without charging a heart", () => {
  const r = ring();
  for (const [i, [answer]] of r.cards[0].variants!.entries()) {
    act(r, r.ring!.order[i % 3], "answer", r.until - 1, i, r.match, answer);
    advance(r, r.until);
  }
  expect(view(r, "one", 0).cycle).toBe(2);
  expect(r.players.every((p) => p.hearts === 3)).toBe(true);
});
it("a disconnected target cannot take the next turn away", () => {
  const r = ring(),
    first = r.ring!.order[0],
    next = r.ring!.order[1];
  act(r, first, "leave", 3900, 0, r.match);
  advance(r, 4900);
  expect(r.players[view(r, next, 4900).active].id).toBe(next);
});

it("updates an overnight lobby at start and keeps the same questions during play", () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date("2026-12-31T23:59:59Z"));
    const room = createRoom(
      "ABCDEF",
      { id: "a", name: "A", hearts: 3 },
      deck(),
    );
    room.mode = "ring";
    room.players.push({ id: "b", name: "B", hearts: 3 });
    const yesterday = room.cards[0].text;
    vi.advanceTimersByTime(1000);
    act(room, "a", "start", 0, 0, room.match);
    expect(room.cards[0].text).not.toBe(yesterday);
    expect(room.cards[0].text).toContain("movie genre");
    vi.advanceTimersByTime(86400000);
    advance(room, 3500);
    expect(room.cards[0].text).toContain("movie genre");
  } finally {
    vi.useRealTimers();
  }
});
