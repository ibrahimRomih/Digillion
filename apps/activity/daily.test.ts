import { it, expect, vi, afterEach } from "vitest";
import { dailyView } from "./daily";
import { day } from "../../packages/shared/index";
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it("keeps progress per account, resumes and clears expired saves at UTC midnight", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-31T23:59:55Z"));
  const m = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i],
    getItem: (k: string) => m.get(k),
    setItem: (k: string, v: string) => m.set(k, v),
    removeItem: (k: string) => m.delete(k),
  });
  const run = (id: string, a = "view") =>
    dailyView(
      { id, name: id, guild: "", avatar: "" },
      a,
      0,
      "abc",
      day(),
    );
  expect(run("a", "next").deadline).toBe(run("a").deadline);
  expect(run("a", "answer").rows.length).toBe(1);
  expect(run("b").rows).toEqual([]);
  expect(run("a").rows.length).toBe(1);
  const slot = "digillion.daily." + day() + ".a";
  m.set(slot, JSON.stringify({ rows: [], deadline: Date.now() + 20000 }));
  expect(run("a").question).toContain("whose capital contains");
  expect(run("a", "restart").question).not.toContain("whose capital contains");
  vi.advanceTimersByTime(5000);
  expect(run("a").rows).toEqual([]);
  expect(m.size).toBe(0);
});
