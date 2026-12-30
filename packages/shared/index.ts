export const tiers = [
  "Miss",
  "Common",
  "Uncommon",
  "Rare",
  "Stellar",
  "Supernova",
  "Singularity",
];
export const tier = (p: number) =>
  [0, 20, 40, 60, 80, 95, 100].findIndex((x) => p <= x);
export const day = (offset = 0) =>
  new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
export const numberOf = (date: string) =>
  String(
    1 + Math.round((Date.parse(date) - Date.parse("2026-01-01")) / 86400000),
  ).padStart(3, "0");
export type Row = {
  question: string;
  category: string;
  input: string;
  canonical?: string;
  points: number;
  reported?: boolean;
  explanation?: string;
};
export type Player = {
  id: string;
  name: string;
  avatar: string;
  guild: string;
};
export type View = {
  user: Player;
  admin: boolean;
  date: string;
  now: number;
  available: boolean;
  question?: string;
  category?: string;
  deadline: number;
  rows: Row[];
  board: (Player & { score: number })[];
  archive: { date: string; rows: Row[] }[];
  streak: number;
  longest: number;
  community: number;
};
