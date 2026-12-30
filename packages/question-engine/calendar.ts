import { countries, languages } from "countries-list";
import elements from "periodic-table/data.json" with { type: "json" };
import { normalize, levels, question, type Q } from "./index.ts";

const places = Object.values(countries);
const geography = "https://www.npmjs.com/package/countries-list/v/3.4.1";
const reference = "https://www.npmjs.com/package/periodic-table";
const calendar =
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getUTCDay";
const math = "https://mathworld.wolfram.com/PrimeNumber.html";
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const zones = Intl.supportedValuesOf("timeZone");
const aliases: Record<string, string[]> = {
  Sulfur: ["Sulphur"],
  Aluminum: ["Aluminium"],
  Cesium: ["Caesium"],
  Tungsten: ["Wolfram"],
};
type Item = { name: string; aliases?: string[] };
function select(category: string, source: string, text: string, items: Item[]) {
  const names = new Set(items.map((x) => normalize(x.name)));
  const answers = items
    .filter((a) => a.name && names.delete(normalize(a.name)))
    .map(({ name }) => ({ name, weight: 1 }));
  const keys = new Set(answers.map((a) => normalize(a.name)));
  return {
    category,
    source,
    text,
    answers: answers.map((a) => ({
      ...a,
      aliases: [
        ...(items.find((x) => x.name === a.name)?.aliases ?? []),
        ...(aliases[a.name] ?? []),
      ].filter((x) => {
        const key = normalize(x);
        if (!key || keys.has(key)) return false;
        keys.add(key);
        return true;
      }),
    })),
  };
}
type Candidate = ReturnType<typeof select>;
const catalog: Candidate[][] = Array.from({ length: 7 }, () => []);
function add(slot: number, c: Candidate) {
  if (c.answers.length >= 8 && c.answers.length <= 80) catalog[slot].push(c);
}
for (const letter of alphabet) {
  const has = (name: string) => normalize(name).includes(letter.toLowerCase());
  const lacks = (name: string) => !has(name);
  const region = places.filter(
    (p) => p.capital && has(p.capital) && lacks(p.name),
  );
  add(
    0,
    select(
      "Geography",
      geography,
      "Name a country or territory whose capital contains “" +
        letter +
        "” but whose English name does not.",
      region.map((p) => ({ name: p.name, aliases: p.alias })),
    ),
  );
  add(
    1,
    select(
      "Chemistry",
      reference,
      "Name an element with “" +
        letter +
        "” in its US English name but not in its symbol.",
      elements.filter((e) => has(e.name) && lacks(e.symbol)),
    ),
  );
  add(
    2,
    select(
      "Languages",
      geography,
      "Name a language in ISO 639-1 whose English name contains “" +
        letter +
        "” but whose two-letter code does not.",
      Object.entries(languages)
        .filter(([code, l]) => has(l.name) && lacks(code))
        .map(([, l]) => ({ name: l.name, aliases: [l.native] })),
    ),
  );
  add(
    3,
    select(
      "World clocks",
      "https://www.iana.org/time-zones",
      "Name a location in an IANA time zone beginning with America/ whose last component contains “" +
        letter +
        "”. Give just the location.",
      zones
        .filter((z) => z.startsWith("America/"))
        .map((z) => ({ name: z.split("/").at(-1)!.replaceAll("_", " ") }))
        .filter((a) => has(a.name)),
    ),
  );
  add(
    6,
    select(
      "Capitals",
      geography,
      "Name a capital without “" +
        letter +
        "” whose country or territory contains “" +
        letter +
        "” in English.",
      places
        .filter((p) => p.capital && lacks(p.capital) && has(p.name))
        .map((p) => ({ name: p.capital })),
    ),
  );
}
for (let base = 1; base <= 90; base++) {
  const end = base + 19;
  add(
    1,
    select(
      "Chemistry",
      reference,
      "Give the full name of an element with an even atomic number from " +
        base +
        " to " +
        end +
        " inclusive.",
      elements.filter(
        (e) =>
          e.atomicNumber >= base &&
          e.atomicNumber <= end &&
          e.atomicNumber % 2 === 0,
      ),
    ),
  );
}
for (let i = 0; i < 110; i++) {
  const low = 101 + i * 10;
  const primes = Array.from({ length: 80 }, (_, j) => low + j).filter((n) => {
    for (let k = 2; k * k <= n; k++) if (n % k === 0) return false;
    return true;
  });
  add(
    4,
    select(
      "Mathematics",
      math,
      "Give a prime number from " + low + " to " + (low + 79) + " inclusive.",
      primes.map((n) => ({ name: String(n) })),
    ),
  );
  const start = 1600 + i * 3;
  const weekday = i % 7;
  const dayName = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][weekday];
  const years = Array.from({ length: 100 }, (_, j) => start + j).filter(
    (y) => new Date(Date.UTC(y, 0, 1)).getUTCDay() === weekday,
  );
  add(
    5,
    select(
      "Calendar",
      calendar,
      "Name a year from " +
        start +
        " to " +
        (start + 99) +
        " that began on a " +
        dayName +
        " in the Gregorian calendar.",
      years.map((y) => ({ name: String(y) })),
    ),
  );
}
// Only finite, enumerated answer sets enter the fallback. Editorial drafts stay separate.
export function calendarSet(date: string): Q[] {
  const day = Math.floor(Date.parse(date) / 86400000);
  return catalog.map((list, i) => {
    const item = list[(day + i * 13) % list.length];
    return question.parse({
      ...item,
      answers: item.answers.map((a) => ({
        ...a,
        weight: Math.max(0.4, 10 / (1 + normalize(a.name).length)),
      })),
      reviewed: false,
      date,
      difficulty: levels[i],
      id: "calendar-" + date + "-" + i,
    });
  });
}
