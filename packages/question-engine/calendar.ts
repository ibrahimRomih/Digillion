import { topics, openTopics, unpack } from "./topics.ts";
import { estimatePoints } from "./rarity.ts";
import { countries, languages } from "countries-list";
import elements from "periodic-table/data.json" with { type: "json" };
import { normalize, question, type Q } from "./index.ts";

const places = Object.values(countries);
const geography = "https://www.npmjs.com/package/countries-list/v/3.4.1";
const reference = "https://www.npmjs.com/package/periodic-table";
const calendar =
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getUTCDay";
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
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
type Item = { name: string; aliases?: string[]; estimatedPoints?: number };
function select(category: string, source: string, text: string, items: Item[]) {
  const names = new Set(items.map((x) => normalize(x.name)));
  const answers = items
    .filter((a) => a.name && names.delete(normalize(a.name)))
    .map(({ name, estimatedPoints }) => ({ name, estimatedPoints, weight: 1 }));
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
for (const q of topics("Food")) offer(2, q.category, q.source, q.text, q.items);
const movies = topics("Movies").map((q) =>
  select(q.category, q.source, q.text, q.items),
);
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
offer(
  3,
  "Languages",
  geography,
  "Name a language.",
  Object.values(languages).map((l) => ({ name: l.name, aliases: [l.native] })),
);
offer(
  4,
  "Capitals",
  geography,
  "Name a capital city.",
  places.map((p) => ({ name: p.capital })),
);
offer(5, "Chemistry", reference, "Name a chemical element.", elements);
const open = Object.entries(openTopics).map(([category, topic]) => {
  const q = unpack(category, topic);
  return select(category, q.source, q.text, q.items);
});
const mix = [
  "Easy",
  "Easy",
  "Easy",
  "Easy",
  "Moderate",
  "Moderate",
  "Hard",
] as const;
export function calendarSet(date: string): Q[] {
  const day = Math.floor(Date.parse(date) / 86400000);
  const selected = warm.map((list, i) => list[(day + i * 13) % list.length]);
  if (day % 3 === 2)
    selected[0] = movies[(Math.floor(day / 3) + 1) % movies.length];
  selected.push(open[day % open.length]);
  return selected.map((item, i) => {
    return question.parse({
      ...item,
      answers: item.answers.map((a) => ({
        ...a,
        weight: 1,
        estimatedPoints:
          a.estimatedPoints ?? estimatePoints(item.category, item.text, a.name),
      })),
      reviewed: false,
      date,
      difficulty: mix[i],
      id: "calendar-" + date + "-" + i,
    });
  });
}
