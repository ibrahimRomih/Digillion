import { z } from "zod";
export const normalize = (s: string) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
export const question = z
  .object({
    id: z.string().regex(/^[\w-]+$/),
    text: z.string().min(10),
    category: z.string().min(1),
    difficulty: z.enum(["Easy", "Moderate", "Hard", "Very hard", "Expert"]),
    date: z.iso.date(),
    source: z.url(),
    reviewed: z.boolean(),
    answers: z
      .array(
        z.object({
          name: z.string().min(1),
          aliases: z.array(z.string()).default([]),
          estimatedPoints: z.number().int().min(1).max(100).optional(),
          weight: z.number().positive().max(10000),
          explanation: z.string().optional(),
          typos: z.array(z.string()).default([]),
        }),
      )
      .min(2),
  })
  .refine((q) => {
    const seen = new Set<string>();
    return q.answers.every((a) =>
      [a.name, ...a.aliases, ...a.typos].every((s) => {
        let k = normalize(s);
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
      }),
    );
  }, "Duplicate or empty normalized answer");
export type Q = z.infer<typeof question>;
export function match(q: Q, input: string) {
  const key = normalize(input);
  return q.answers.find((a) =>
    [a.name, ...a.aliases, ...a.typos].some((s) => normalize(s) === key),
  );
}
export function score(
  q: Q,
  name?: string,
  counts: Record<string, number> = {},
) {
  const a = q.answers.find((x) => x.name === name);
  if (!a) return 0;
  if (a.estimatedPoints !== undefined) return a.estimatedPoints;
  const prior = a.weight / q.answers.reduce((n, x) => n + x.weight, 0);
  const share =
    (40 * prior + (Object.hasOwn(counts, a.name) ? counts[a.name] : 0)) /
    (40 + Object.values(counts).reduce((a, b) => a + b, 0));
  return Math.max(1, Math.min(100, Math.round(100 * Math.exp(-6 * share))));
}
export const levels: readonly Q["difficulty"][] = [
  "Moderate",
  "Hard",
  "Hard",
  "Hard",
  "Very hard",
  "Very hard",
  "Expert",
] as const;
