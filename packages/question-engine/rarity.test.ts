import { it, expect } from "vitest";
import { calendarSet } from "./calendar.ts";
import { match, score } from "./index.ts";
import { estimatePoints } from "./rarity.ts";
const daily = calendarSet("2026-12-30");
it("rewards less obvious guesses even in large answer sets", () => {
  const q = daily[3];
  expect(q.answers.length).toBeGreaterThan(100);
  expect(score(q, "Arabic")).toBe(12);
  expect(score(q, "Swahili")).toBeGreaterThan(score(q, "Arabic"));
  expect(score(q, "Bislama")).toBeGreaterThan(score(q, "Swahili"));
  expect(
    score(
      {
        ...q,
        answers: q.answers.filter(
          (a) => a.name === "Arabic" || a.name === "Spanish",
        ),
      },
      "Arabic",
    ),
  ).toBe(12);
  expect(score(q, match(q, "العربية")?.name)).toBe(12);
  expect(score(q, "invalid")).toBe(0);
});
it("rates answers by category and gives aliases identical points", () => {
  for (const [category, common, rare] of [
    ["Football", "Brazil", "Uruguay"],
    ["Planets", "Mars", "Neptune"],
    ["Animals", "Dragon", "Rooster"],
    ["Chemistry", "Oxygen", "Osmium"],
    ["Geography", "Canada", "Kiribati"],
    ["Capitals", "Paris", "Thimphu"],
    ["World clocks", "New York", "Rankin Inlet"],
    ["Months", "January", "November"],
    ["Zodiac", "Leo", "Sagittarius"],
  ])
    expect(estimatePoints(category, "", rare)).toBeGreaterThan(
      estimatePoints(category, "", common),
    );
  expect(score(daily[0], match(daily[0], "Brasil")?.name)).toBe(
    score(daily[0], "Brazil"),
  );
  expect(
    new Set(daily[2].answers.map((a) => score(daily[2], a.name))).size,
  ).toBe(1);
});
