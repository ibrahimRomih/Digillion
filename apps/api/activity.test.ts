import express from "express";
import { it, expect, vi, afterEach } from "vitest";
import { installParty, verifyInstance } from "./party.ts";
import { day } from "../../packages/shared/index.ts";
import { calendarSet } from "../../packages/question-engine/calendar.ts";
import { once } from "node:events";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("keeps the same set for everyone and changes every slot each day", () => {
  const sets = new Set<string>();
  const history = new Set<string>();
  let last = calendarSet(day());
  for (let i = 1; i <= 365; i++) {
    const next = calendarSet(day(i));
    if (
      next.length !== 7 ||
      next.some((q, k) => q.text === last[k].text || q.answers.length < 8)
    )
      throw Error(day(i));
    expect(new Set(next.map((q) => q.category)).size).toBe(7);
    expect(next.map((q) => q.text).join(" ")).not.toMatch(
      /atomic number|\d+ to \d+|\d+-letter|IANA|prime number|Gregorian|\d+ letters/i,
    );
    expect(next[2].category).toBe("Food");
    expect(next.some((q) => q.category === "Numbers")).toBe(false);
    sets.add(JSON.stringify(next.map((q) => q.text).sort()));
    for (const q of next) if (q.category === "History") history.add(q.text);
    last = next;
  }
  expect(sets.size).toBe(365);
  expect(history.size).toBe(0);
}, 20000);
it("checks the Discord app, instance and signed-in member", async () => {
  vi.stubEnv("DISCORD_CLIENT_ID", "42");
  vi.stubEnv("DISCORD_BOT_TOKEN", "test");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ instance_id: "abc", application_id: "42", users: ["a"] }),
    ),
  );
  expect(await verifyInstance("abc", "a")).toBe(true);
  expect(await verifyInstance("abc", "b")).toBe(false);
  expect(await verifyInstance("def", "a")).toBe(false);
});
it("joins concurrent Discord arrivals without codes, isolates instances and allows watching", async () => {
  vi.stubEnv("LOCAL_DB", ":memory:");
  const app = express();
  app.use(express.json());
  installParty(
    app,
    false,
    (id) => ({
      id,
      name: id,
      guild: "",
      avatar: "",
      instance: id === "third" ? "instance2" : "instance1",
    }),
    async (_, id) => {
      if (id === "first")
        await new Promise((resolve) => setTimeout(resolve, 60));
      return id !== "impostor";
    },
  );
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const addr = server.address();
  if (!addr || typeof addr === "string") throw Error();
  const call = async (id: string, action = "activity", code = "", match = "") =>
    (
      await fetch("http://127.0.0.1:" + addr.port + "/api/party", {
        method: "POST",
        headers: { Authorization: id, "Content-Type": "application/json" },
        body: JSON.stringify({ action, code, match, name: "Fake username" }),
      })
    ).json();
  try {
    const [a, b] = await Promise.all([call("first"), call("second")]);
    expect(a.players[0].host).toBe(true);
    expect(b.players[0].name).toBe("first");
    expect(a.mode).toBe("ring");
    expect(a.players[0].name).toBe("first");
    expect(a.code).toBeTruthy();
    expect(a.code).toEqual(b.code);
    const r = await call("first");
    expect(r.players).toHaveLength(2);
    expect((await call("third")).code).not.toEqual(a.code);
    expect((await call("impostor")).error).toBeTruthy();
    expect((await call("impostor", "view", a.code)).error).toBeTruthy();
    expect(
      (await call(r.players[0].name, "start", r.code, r.match)).phase,
    ).toBe("countdown");
    const late = await call("late");
    expect(late.code).toBe(r.code);
    expect(late.players.some((p: { me: boolean }) => p.me)).toBe(false);
  } finally {
    server.close();
  }
});
