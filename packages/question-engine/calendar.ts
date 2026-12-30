import { estimatePoints } from "./rarity.ts";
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
  "Washington D.C.": ["Washington", "Washington DC", "District of Columbia"],
  "Mexico City": ["Ciudad de Mexico", "CDMX"],
  "New Delhi": ["Delhi"],
  Kyiv: ["Kiev"],
  Kiev: ["Kyiv"],
  Beijing: ["Peking"],
  Cairo: ["Al Qahirah"],
  Bangkok: ["Krung Thep"],
  Athens: ["Athina"],
  Rome: ["Roma"],
  Lisbon: ["Lisboa"],
  Vienna: ["Wien"],
  Copenhagen: ["Kobenhavn"],
  Warsaw: ["Warszawa"],
  Moscow: ["Moskva"],
  Prague: ["Praha"],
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
function country(p: (typeof places)[number]): Item {
  return {
    name: p.name,
    aliases: [
      ...(p.alias ?? []),
      p.native,
      ...([
        "United Kingdom",
        "United States",
        "Netherlands",
        "Philippines",
        "Bahamas",
        "Gambia",
        "Maldives",
        "United Arab Emirates",
      ].includes(p.name)
        ? ["The " + p.name]
        : []),
    ],
  };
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
      region.map(country),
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
        .map((z) => ({
          name: z.split("/").at(-1)!.replaceAll("_", " "),
          aliases: [z, z.slice(8)],
        }))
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
      "Give a year from " +
        start +
        " to " +
        (start + 99) +
        " when January 1 fell on a " +
        dayName +
        " in the Gregorian calendar.",
      years.map((y) => ({ name: String(y) })),
    ),
  );
}
// Every warm-up has at least eight distinct answers for a full Cave Ring.
const warm: Candidate[][] = Array.from({ length: 6 }, () => []);
function offer(
  slot: number,
  category: string,
  source: string,
  text: string,
  items: Item[],
) {
  const q = select(category, source, text, items);
  if (q.answers.length >= (slot === 3 ? 18 : slot === 1 ? 12 : 8))
    warm[slot].push(q);
}
const words = (list: string) =>
  list.split("|").map((entry) => {
    const [name, ...aliases] = entry.split("/");
    return { name, aliases };
  });
const months = words(
  "January/Jan|February/Feb|March/Mar|April/Apr|May|June/Jun|July/Jul|August/Aug|September/Sep/Sept|October/Oct|November/Nov|December/Dec",
);
offer(
  0,
  "Planets",
  "https://science.nasa.gov/solar-system/planets/",
  "Name a planet in our solar system.",
  words("Mercury|Venus|Earth|Mars|Jupiter|Saturn|Uranus|Neptune"),
);
offer(
  0,
  "Months",
  calendar,
  "Name a month with at least 30 days.",
  months.filter((m) => m.name !== "February"),
);
offer(
  0,
  "Animals",
  "https://www.britannica.com/topic/Chinese-zodiac",
  "Name an animal in the Chinese zodiac.",
  words(
    "Rat/Mouse|Ox/Cow/Bull|Tiger|Rabbit/Hare|Dragon|Snake|Horse|Goat/Sheep/Ram|Monkey|Rooster/Chicken|Dog|Pig/Boar",
  ),
);
offer(
  0,
  "Football",
  "https://www.fifa.com/en/tournaments/mens/worldcup",
  "Name a country that won the men's football World Cup before 2023.",
  words(
    "Brazil/Brasil|Argentina|France|Germany/West Germany|Italy/Italia|England|Spain/Espana|Uruguay",
  ),
);
offer(
  0,
  "Zodiac",
  "https://www.britannica.com/topic/zodiac",
  "Name one of the 12 Western zodiac signs.",
  words(
    "Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio/Scorpius|Sagittarius|Capricorn/Capricornus|Aquarius|Pisces",
  ),
);
for (const letter of "AT") {
  offer(
    0,
    "Months",
    calendar,
    "Name a month without the letter " + letter + ".",
    months.filter((m) => !m.name.toUpperCase().includes(letter)),
  );
}
const regions = {
  AF: "Africa",
  AS: "Asia",
  EU: "Europe",
  SA: "South America",
  NA: "North America",
  OC: "Oceania",
};
for (const [code, label] of Object.entries(regions))
  offer(
    1,
    "Geography",
    geography,
    "Name a country or territory in " + label + ".",
    places
      .filter(
        (p) =>
          p.continent === code ||
          p.continents?.includes(code as typeof p.continent),
      )
      .map(country),
  );
for (let n = 2; n <= 11; n++) {
  const end = n * 12;
  offer(
    2,
    "Numbers",
    math,
    "Give a multiple of " + n + " from " + n + " to " + end + ".",
    Array.from({ length: 12 }, (_, i) => ({ name: String((i + 1) * n) })),
  );
  offer(
    2,
    "Numbers",
    math,
    "Give a two-digit number ending in " + (n % 10) + ".",
    Array.from({ length: 9 }, (_, i) => ({
      name: String((i + 1) * 10 + (n % 10)),
    })),
  );
}
for (const letter of alphabet) {
  const has = (name: string) => normalize(name).includes(letter.toLowerCase());
  offer(
    1,
    "Geography",
    geography,
    "Name a country or territory with the letter " +
      letter +
      " in its English name.",
    places.filter((p) => has(p.name)).map(country),
  );
  offer(
    3,
    "Languages",
    geography,
    "Name a language with the letter " + letter + " in its English name.",
    Object.values(languages)
      .filter((l) => has(l.name))
      .map((l) => ({ name: l.name, aliases: [l.native] })),
  );
  offer(
    4,
    "Capitals",
    geography,
    "Name a capital city containing the letter " + letter + ".",
    places.filter((p) => has(p.capital)).map((p) => ({ name: p.capital })),
  );
  offer(
    5,
    "Chemistry",
    reference,
    "Name a chemical element containing the letter " + letter + ".",
    elements.filter((e) => has(e.name)),
  );
}
for (let length = 4; length <= 10; length++) {
  offer(
    3,
    "Languages",
    geography,
    "Name a language with a " + length + "-letter English name.",
    Object.values(languages)
      .filter((l) => normalize(l.name).length === length)
      .map((l) => ({ name: l.name, aliases: [l.native] })),
  );
  offer(
    4,
    "Capitals",
    geography,
    "Name a capital city with " + length + " letters. Ignore spaces.",
    places
      .filter((p) => normalize(p.capital).length === length)
      .map((p) => ({ name: p.capital })),
  );
  offer(
    5,
    "Chemistry",
    reference,
    "Name a chemical element with " + length + " letters in its US name.",
    elements.filter((e) => e.name.length === length),
  );
}

const mix = [
  "Easy",
  "Easy",
  "Easy",
  "Easy",
  "Moderate",
  "Moderate",
  "Hard",
] as const;
export function calendarSet(date: string, original = false): Q[] {
  const day = Math.floor(Date.parse(date) / 86400000);
  // Advance each challenge category once per weekly rotation.
  const pool = catalog[day % catalog.length];
  const challenge = pool[Math.floor(day / catalog.length) % pool.length];
  const selected = original
    ? catalog.map((list, i) => list[(day + i * 13) % list.length])
    : [...warm.map((list, i) => list[(day + i * 13) % list.length]), challenge];
  return selected.map((item, i) => {
    return question.parse({
      ...item,
      answers: item.answers.map((a) => ({
        ...a,
        weight: 1,
        estimatedPoints: estimatePoints(item.category, item.text, a.name),
      })),
      reviewed: false,
      date,
      difficulty: original ? levels[i] : mix[i],
      id: "calendar-" + date + "-" + i,
    });
  });
}
