import { it, expect } from "vitest";
import { calendarSet } from "./calendar.ts";
import { suggestions, variants, yearFact } from "./suggest.ts";
import { match } from "./index.ts";
it("only suggests available answers, with prefixes, partial words, aliases and swaps", () => {
  const groups = [
    ["Australia"],
    ["Austria"],
    ["United States", "USA", "America"],
    ["Mexico"],
  ];
  expect(suggestions(groups, "au")).toEqual([]);
  expect(suggestions(groups, "aus")).toEqual(["Austria", "Australia"]);
  expect(suggestions(groups, "aus", ["Austria"])).toEqual(["Australia"]);
  expect(suggestions(groups, "tral")).toContain("Australia");
  expect(suggestions(groups, "Autralia")).toContain("Australia");
  expect(suggestions(groups, "Amer")).toEqual(["United States"]);
  expect(suggestions(groups, "USA")).toEqual([]);
  expect(suggestions(groups, "zzzz")).toEqual([]);
});
it("recognizes every Monday in the example range and explains the Saturday", () => {
  const q = Array.from(
    { length: 110 },
    (_, i) =>
      calendarSet(
        new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
        true,
      )[5],
  ).find((q) => q.text.includes("1876 to 1975"))!;
  expect(yearFact("1876")).toContain("Saturday");
  expect(match(q, "1876")).toBeUndefined();
  expect(q.answers.map((a) => Number(a.name))).toEqual([
    1877, 1883, 1894, 1900, 1906, 1912, 1917, 1923, 1934, 1940, 1945, 1951,
    1962, 1968, 1973,
  ]);
  expect(suggestions(variants(q), "187")[0]).toBe("1877");
  expect(suggestions(variants(q), "1876")[0]).toBe("1877");
  expect(suggestions(variants(q), "1877")).toEqual([]);
});
it("round trips suggestions through the actual grader across every category", () => {
  for (let i = 0; i < 110; i++) {
    const qs = calendarSet(
      new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
    );
    for (const q of qs) {
      const groups = variants(q);
      for (const [name, ...aliases] of groups)
        for (const value of [name, ...aliases]) {
          if (match(q, value)?.name !== name) throw Error(q.text + " " + value);
        }
      const answers = suggestions(groups, groups[0][0].slice(0, 3));
      for (const name of answers) if (!match(q, name)) throw Error(name);
    }
  }
}, 20000);

it("gives every day four easy rounds, two moderate rounds and one rotating challenge", () => {
  const topics = new Set<string>();
  for (let i = 0; i < 28; i++) {
    const set = calendarSet(
      new Date(Date.UTC(2026, 11, 30 + i)).toISOString().slice(0, 10),
    );
    expect(set.map((q) => q.difficulty)).toEqual([
      "Easy",
      "Easy",
      "Easy",
      "Easy",
      "Moderate",
      "Moderate",
      "Hard",
    ]);
    expect(set.every((q) => q.answers.length >= 8)).toBe(true);
    topics.add(set[6].category);
  }
  expect(topics.size).toBe(7);
});
