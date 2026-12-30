import {
  suggestions,
  variants,
} from "../../packages/question-engine/suggest.ts";
import { calendarSet } from "../../packages/question-engine/calendar.ts";
import { randomInt, randomUUID } from "node:crypto";
import { z } from "zod";
import type { Express } from "express";
import { rateLimit } from "express-rate-limit";
import type { PartyView, Phase } from "../../packages/shared/party.ts";
import {
  match,
  normalize,
  type Q,
} from "../../packages/question-engine/index.ts";
import { day, type Player } from "../../packages/shared/index.ts";

type Puzzle = {
  text: string;
  category: string;
  example: string;
  variants?: string[][];
  accept: (a: string) => boolean;
};
function shuffled<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
// Each room gets one frozen deck. Never draw an unpublished or active daily.
export function deck(
  previous: Q[] = [],
  ordered = false,
  practice = false,
): Puzzle[] {
  const pool = previous.filter(
    (q) => practice || (q.reviewed && q.date < day()),
  );
  const cards: Puzzle[] = (ordered ? pool : shuffled(pool))
    .slice(0, 7)
    .map((q) => ({
      text: q.text,
      category: q.category,
      example: q.answers[0].name,
      variants: variants(q),
      accept: (a) => !!match(q, a),
    }));
  const choose = (xs: string[]) => xs[randomInt(xs.length)];
  const add = (
    category: string,
    text: string,
    answers: string[],
    numeric = false,
  ) => {
    cards.push({
      category,
      text,
      example: choose(answers),
      variants: answers.map((a) => [a]),
      accept: (input) =>
        numeric
          ? /^[0-9]+$/.test(input) && answers.includes(String(Number(input)))
          : answers.some((a) => normalize(a) === normalize(input)),
    });
  };
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(2024, i, 1)).toLocaleString("en-US", {
      month: "long",
      timeZone: "UTC",
    }),
  );
  const letter = choose(["r", "a", "e", "u"]);
  add(
    "Calendar",
    "Name a month whose English name contains “" + letter.toUpperCase() + "”.",
    months.filter((m) => m.toLowerCase().includes(letter)),
  );
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const start = randomInt(0, 18);
  add(
    "Alphabet",
    "Give one letter strictly between " +
      alphabet[start] +
      " and " +
      alphabet[start + 7] +
      " that is not a vowel (A, E, I, O, U).",
    [...alphabet.slice(start + 1, start + 7)].filter(
      (c) => !"AEIOU".includes(c),
    ),
  );
  const n = randomInt(3, 10);
  const range = Array.from({ length: 99 }, (_, i) => i + 1);
  add(
    "Number sense",
    "Give a two-digit multiple of " +
      n +
      " that is not a multiple of " +
      (n + 1) +
      ".",
    range.filter((i) => i > 9 && i % n === 0 && i % (n + 1) !== 0).map(String),
    true,
  );
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const shift = randomInt(8, 28),
    d = randomInt(7);
  add(
    "Calendar",
    "If today is " +
      days[d] +
      ", what day of the week is it in " +
      shift +
      " days?",
    [days[(d + shift) % 7]],
  );
  const goal = randomInt(6, 14);
  add(
    "Number sense",
    "Give a two-digit number whose digits add up to " + goal + ".",
    range
      .filter((i) => i > 9 && Math.floor(i / 10) + (i % 10) === goal)
      .map(String),
    true,
  );
  const animals = [
    "dolphin",
    "badger",
    "lizard",
    "walrus",
    "falcon",
    "jaguar",
    "donkey",
    "rabbit",
    "penguin",
    "octopus",
    "leopard",
    "hamster",
  ];
  const animal = choose(animals);
  let puzzle = animal;
  while (puzzle === animal) puzzle = shuffled([...animal]).join("");
  add("Word scramble", "Unscramble this animal name: " + puzzle.toUpperCase(), [
    animal,
  ]);
  const base = randomInt(2, 6),
    first = randomInt(1, 7);
  add(
    "Patterns",
    "Each term multiplies by the same whole number. What follows " +
      [0, 1, 2].map((i) => first * base ** i).join(", ") +
      "?",
    [String(first * base ** 3)],
    true,
  );
  return ordered ? cards.slice(0, 7) : shuffled(cards.slice(0, 7));
}
type Seat = {
  id: string;
  name: string;
  hearts: number;
  meters?: number;
  answer?: string;
  result?: string;
};
export type Room = {
  code: string;
  match: string;
  players: Seat[];
  cards: Puzzle[];
  phase: Phase;
  round: number;
  until: number;
  touched: number;
  finalNames?: string[];
  instance?: string;
  allowed?: Set<string>;
  pool?: Puzzle[];
  ring?: { order: string[]; prompt: number; used: string[]; change: boolean };
  mode?: "ring" | "classic";
};
export function createRoom(code: string, player: Seat, cards: Puzzle[]): Room {
  return {
    code,
    players: [player],
    cards,
    phase: "lobby",
    round: 0,
    until: 0,
    match: randomUUID(),
    touched: Date.now(),
  };
}

function prepareRing(r: Room) {
  const ids = r.players.map((p) => p.id);
  const first = randomInt(ids.length);
  const order = ids.slice(first).concat(ids.slice(0, first));
  r.cards =
    r.pool ?? deck([], true).filter((q) => (q.variants?.length ?? 0) > 1);
  r.ring = { order, prompt: 0, used: [], change: false };
}
function target(r: Room) {
  const order = r.ring?.order;
  return order
    ? r.players.find((p) => p.id === order[r.round % order.length])
    : undefined;
}
function card(r: Room) {
  return r.cards[r.ring ? r.ring.prompt % r.cards.length : r.round];
}
function finish(r: Room) {
  r.phase = "finished";
  r.until = 0;
  const best = Math.max(...r.players.map((p) => p.hearts));
  r.finalNames =
    best > 0
      ? r.players.filter((p) => p.hearts === best).map((p) => p.name)
      : [];
}
function closeRound(r: Room, at: number) {
  if (r.ring) {
    const p = target(r);
    if (p) {
      if (p.answer) {
        p.result = "Correct";
        r.ring.used.push(p.answer);
        r.ring.change = r.ring.used.length === card(r).variants!.length;
      } else {
        p.result = "Time up";
        r.ring.change = true;
        p.hearts--;
      }
    }
    r.phase = "reveal";
    r.until = at + (p?.answer ? 1500 : 3000);
    return;
  }
  for (const p of r.players) {
    if (!p.hearts) continue;
    const right = !!p.answer && r.cards[r.round].accept(p.answer);
    p.meters = (p.meters ?? 0) + (right ? 51 : 1);
    p.result = right
      ? "Correct"
      : p.answer === undefined
        ? "Time up"
        : p.answer
          ? "Incorrect"
          : "Skipped";
    if (!right) p.hearts--;
  }
  r.phase = "reveal";
  r.until = at + 4500;
}
const alive = (r: Room) => r.players.filter((p) => p.hearts > 0);
export function advance(r: Room, now: number) {
  while (r.until && r.until <= now) {
    if (r.phase === "play") {
      closeRound(r, r.until);
      continue;
    }
    if (r.phase === "reveal") {
      if (r.ring) {
        if (alive(r).length <= 1) {
          finish(r);
          return;
        }
        if (r.ring.change) {
          r.ring.prompt++;
          r.ring.used = [];
          r.ring.change = false;
        }
        do {
          r.round++;
        } while (!target(r)?.hearts);
      } else {
        if (alive(r).length <= 1 || r.round === r.cards.length - 1) {
          finish(r);
          return;
        }
        r.round++;
      }
    }
    for (const p of r.players) {
      delete p.answer;
      delete p.result;
    }
    r.phase = "play";
    r.until += 25000;
  }
}
function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
export function act(
  r: Room,
  id: string,
  action: string,
  now: number,
  round: number,
  matchId: string,
  input = "",
) {
  advance(r, now);
  const me = r.players.find((p) => p.id === id);
  check(me, "Join the party first.");
  if (action === "view" || action === "join") return;
  if (action === "leave") {
    const leavingActive = target(r) === me;
    r.players = r.players.filter((p) => p !== me);
    if (r.ring) {
      if (r.phase !== "finished") {
        if (alive(r).length < 2) finish(r);
        else if (leavingActive) {
          r.phase = "reveal";
          r.until = now + 1000;
        }
      }
      return;
    }
    if (
      (r.phase === "countdown" || r.phase === "play") &&
      alive(r).length < 2
    ) {
      r.phase = "finished";
      const best = Math.max(...r.players.map((p) => p.hearts));
      r.finalNames =
        best > 0
          ? r.players.filter((p) => p.hearts === best).map((p) => p.name)
          : [];
      r.until = 0;
    } else if (
      r.phase === "play" &&
      alive(r).every((p) => p.answer !== undefined)
    )
      closeRound(r, now);
    return;
  }
  check(matchId === r.match, "The match has changed.");
  if (action === "start" || action === "rematch") {
    check(me === r.players[0], "Only the host can start.");
    if (action === "rematch") {
      check(r.phase === "finished", "This match is still running.");
      r.players = r.players.map(({ id, name }) => ({ id, name, hearts: 3 }));
      r.phase = "lobby";
      delete r.finalNames;
      delete r.ring;
      r.match = randomUUID();
      r.round = 0;
      r.cards = deck();
      return;
    }
    check(
      r.phase === "lobby" && r.players.length >= 2,
      "At least two players are required.",
    );
    if (r.mode === "ring") prepareRing(r);
    r.phase = "countdown";
    r.until = now + 3500;
    return;
  }
  check(
    action === "answer" && r.phase === "play" && round === r.round,
    "Round closed.",
  );
  check(
    me.hearts > 0 && me.answer === undefined,
    "Answer already locked or out of hearts.",
  );
  if (r.ring) {
    check(target(r) === me, "Wait for your turn.");
    const q = card(r);
    const value = input.trim();
    check(value && q.accept(value), "Try again — the clock is still running.");
    const key = /^\d+$/.test(value) ? String(Number(value)) : normalize(value);
    const canonical = q.variants!.find((group) =>
      group.some((item) => normalize(item) === key),
    )?.[0];
    check(canonical, "Try again — the clock is still running.");
    check(
      !r.ring.used.includes(canonical),
      "Already used — try another answer.",
    );
    me.answer = canonical;
    closeRound(r, now);
    return;
  }
  me.answer = input.trim();
  if (alive(r).every((p) => p.answer !== undefined)) closeRound(r, now);
}
export function view(r: Room, id: string, now: number): PartyView {
  const reveal = r.phase === "reveal" || r.phase === "finished";
  const q = card(r);

  return {
    now,
    mode: r.mode ?? "classic",
    active: r.players.indexOf(target(r)!),
    cycle: r.ring ? r.ring.prompt + 1 : r.round + 1,
    used: r.ring?.used ?? [],
    exhausted: !!r.ring && r.ring.used.length === q.variants?.length,
    code: r.code,
    match: r.match,
    phase: r.phase,
    until: r.until,
    round: r.round,
    question: r.phase === "play" || reveal ? q.text : undefined,
    category: q.category,
    example: reveal
      ? r.ring
        ? target(r)?.result === "Time up"
          ? q.variants?.find((group) => !r.ring!.used.includes(group[0]))?.[0]
          : undefined
        : q.example
      : undefined,
    players: r.players.map((p, i) => ({
      name: p.name,
      me: p.id === id,
      host: i === 0,
      hearts: p.hearts,
      meters: p.meters ?? 0,
      locked: p.answer !== undefined,
      result: reveal ? p.result : undefined,
      answer: reveal ? p.answer : undefined,
    })),
    winners: r.finalNames ?? [],
  };
}
const body = z.object({
  mode: z.literal("ring").optional(),
  action: z.enum([
    "activity",
    "suggest",
    "create",
    "join",
    "start",
    "view",
    "answer",
    "leave",
    "rematch",
  ]),
  code: z.string().max(6).default(""),
  guest: z.uuid().optional(),
  match: z.string().max(40).default(""),
  round: z.number().int().min(0).nonnegative().default(0),
  input: z.string().max(160).default(""),
});
export async function verifyInstance(instance: string, id: string) {
  const { DISCORD_CLIENT_ID: app, DISCORD_BOT_TOKEN: token } = process.env;
  if (!app || !token) return false;
  const result = await fetch(
    "https://discord.com/api/v10/applications/" +
      app +
      "/activity-instances/" +
      encodeURIComponent(instance),
    {
      headers: { Authorization: "Bot " + token },
      signal: AbortSignal.timeout(6000),
    },
  );
  if (!result.ok) return false;
  const data = await result.json();
  return (
    data.instance_id === instance &&
    data.application_id === app &&
    Array.isArray(data.users) &&
    data.users.includes(id)
  );
}
export function installParty(
  app: Express,
  local: boolean,
  authenticate: (key: string) => (Player & { instance?: string }) | undefined,
  verify = verifyInstance,
) {
  const arrivals = new Map<string, Promise<void>>();
  const rooms = new Map<string, Room>();
  setInterval(() => {
    for (const [code, r] of rooms)
      if (r.touched < Date.now() - 1800000) rooms.delete(code);
  }, 60000).unref();
  app.post(
    "/api/party",
    rateLimit({ windowMs: 60000, limit: 1200 }),
    async (req, res) => {
      const parsed = body.safeParse(req.body);
      if (!parsed.success)
        return void res.status(400).json({ error: "Invalid party request." });
      const { guest, match, round, input } = parsed.data;
      let { action, code } = parsed.data;
      const user = authenticate(req.get("authorization") || "");
      const id = local ? guest : user?.id;
      if (!id) return void res.sendStatus(401);
      const player = { id, name: local ? "Miner 1" : user!.name, hearts: 3 };
      try {
        const instance = local ? "practice" : user?.instance;
        const find = () =>
          Array.from(rooms.values()).find((room) => room.instance === instance);
        if (action === "activity") {
          if (!instance) throw Error("Join through Discord.");
          if (!local) {
            // Admit verified members in arrival order, even if Discord replies out of order.
            const earlier = arrivals.get(instance);
            const valid = verify(instance, id).catch(() => false);
            const pending = Promise.all([earlier, valid]).then(() => {});
            arrivals.set(instance, pending);
            await pending;
            if (arrivals.get(instance) === pending) arrivals.delete(instance);
            check(
              await valid,
              "Discord could not confirm this Activity. Retry in a moment.",
            );
          }
          const current = find();
          current?.allowed?.add(id);
          action = current ? "join" : "create";
          code = current?.code ?? "";
        } else if (instance && ["create", "join"].includes(action))
          throw Error("Join through Discord.");
        if (action === "create") {
          check(player.name, "Discord username unavailable.");
          check(rooms.size < 500, "Too many rooms. Try later.");
          const previous = local ? [] : calendarSet(day(-1));
          {
            let key = "";
            do {
              key = Array.from(
                { length: 6 },
                () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[randomInt(32)],
              ).join("");
            } while (rooms.has(key));
            const r = createRoom(key, player, deck(previous, false, true));
            r.instance = instance;
            if (instance) r.allowed = new Set([id]);
            r.mode = "ring";
            const source = local ? calendarSet(day()) : previous;
            r.pool = deck(source, true, true).filter(
              (q) => q.variants!.length > 1,
            );
            rooms.set(key, r);
            return void res.json(view(r, id, Date.now()));
          }
        }
        const r = rooms.get(code);
        check(
          r && r.instance === instance && (!instance || r.allowed?.has(id)),
          "Room not found or expired.",
        );
        const now = Date.now();
        advance(r, now);
        if (action === "suggest") {
          check(
            r.ring &&
              r.phase === "play" &&
              r.match === match &&
              r.round === round &&
              target(r)?.id === id,
            "Turn unavailable.",
          );
          return void res.json(
            suggestions(card(r).variants ?? [], input, r.ring.used),
          );
        }
        // Connected latecomers watch the active match, then take a seat in the next lobby.
        if (instance && !r.players.some((p) => p.id === id)) {
          if (!["activity", "join", "view", "leave"].includes(action))
            throw Error("Spectators cannot play this turn.");
          if (action === "leave") return void res.json({});
          if (r.phase !== "lobby" || r.players.length >= 8)
            return void res.json(view(r, id, now));
          action = "join";
        }
        if (action === "join" && !r.players.some((p) => p.id === id)) {
          if (local) {
            let n = 1;
            while (r.players.some((p) => p.name === "Miner " + n)) n++;
            player.name = "Miner " + n;
          }
          check(r.phase === "lobby", "This match already started.");
          check(r.players.length < 8, "This room is full.");
          check(player.name, "Discord username unavailable.");
          check(
            !r.players.some(
              (p) => p.name.toLowerCase() === player.name.toLowerCase(),
            ),
            "Name already in use.",
          );
          r.players.push(player);
        }
        act(r, id, action, now, round, match, input);
        r.touched = now;
        if (!r.players.length) rooms.delete(code);
        res.json(action === "leave" ? {} : view(r, id, now));
      } catch (e) {
        res.status(409).json({
          error: e instanceof Error ? e.message : "Could not update room.",
        });
      }
    },
  );
}
