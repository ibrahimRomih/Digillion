export type Phase = "lobby" | "countdown" | "play" | "reveal" | "finished";
export type PartyView = {
  mode: "ring" | "classic";
  active: number;
  cycle: number;
  used: string[];
  exhausted: boolean;
  code: string;
  phase: Phase;
  round: number;
  now: number;
  until: number;
  match: string;
  question?: string;
  example?: string;
  category?: string;
  players: {
    name: string;
    me: boolean;
    host: boolean;
    hearts: number;
    meters: number;
    locked: boolean;
    result?: string;
    answer?: string;
  }[];
  winners: string[];
};
