import { installParty } from "./party.ts";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import "dotenv/config";
const dev =
  process.env.NODE_ENV !== "production" && !process.env.DISCORD_CLIENT_ID;
import { type Player } from "../../packages/shared/index.ts";
const app = express(),
  env = process.env;
if (!dev) {
  for (const key of [
    "DISCORD_CLIENT_ID",
    "DISCORD_CLIENT_SECRET",
    "DISCORD_BOT_TOKEN",
  ]) {
    if (!env[key]?.trim()) throw Error("Missing environment variable " + key);
  }
}
app.disable("x-powered-by");
app.get("/healthz", (_, res) => res.json({ ok: true }));
const sessions = new Map<
  string,
  { user: Player; expires: number; instance?: string }
>();
app.use("/api/party", express.json({ limit: "3kb" }));
installParty(app, dev, (key) => {
  const s = sessions.get(key);
  return s && s.expires > Date.now()
    ? { ...s.user, instance: s.instance }
    : undefined;
});
app.use(
  "/api",
  rateLimit({ windowMs: 60000, limit: 180 }),
  express.json({ limit: "2mb" }),
);
app.get("/api/config", (_, res) =>
  res.set("Cache-Control", "no-store").json({
    client: env.DISCORD_CLIENT_ID,
    dev,
  }),
);
app.post("/api/auth", async (req, res) => {
  let instance: string | undefined;
  let user: Player,
    access_token = "";
  if (dev) user = { id: "local", name: "Explorer", avatar: "", guild: "local" };
  else {
    const { code, instanceId } = z
      .object({
        instanceId: z.string().regex(/^[a-zA-Z0-9_-]{1,256}$/),
        code: z.string(),
      })
      .parse(req.body);
    instance = instanceId;
    const response = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID!,
        client_secret: env.DISCORD_CLIENT_SECRET!,
        grant_type: "authorization_code",
        code,
      }),
    });
    if (!response.ok) {
      const reason = (await response.json().catch(() => null))?.error;
      const error =
        reason === "invalid_client"
          ? "Check the Discord client ID and secret in Railway."
          : reason === "invalid_grant"
            ? "Discord rejected the sign-in code. Relaunch the Activity."
            : "Discord token exchange failed (" + response.status + ").";
      return void res.status(502).json({ error });
    }
    access_token = (await response.json()).access_token;
    const headers = { Authorization: "Bearer " + access_token };
    const me = await fetch("https://discord.com/api/v10/users/@me", {
      headers,
      signal: AbortSignal.timeout(10000),
    });
    if (!me.ok)
      return void res
        .status(502)
        .json({ error: "Discord profile lookup failed (" + me.status + ")." });
    const { id, username, avatar } = await me.json();
    user = {
      id,
      name: username,
      avatar: avatar
        ? "https://cdn.discordapp.com/avatars/" + id + "/" + avatar + ".png"
        : "",
      guild: "",
    };
  }
  const token = randomUUID();
  sessions.set(token, { user, instance, expires: Date.now() + 3600000 * 6 });
  res.set("Cache-Control", "no-store").json({ token, access_token, user });
});
app.use(express.static("apps/activity/dist"));
app.use(((err, req, res, next) => {
  console.error("API request failed", req.path);
  res.status(400).json({ error: "Request failed" });
}) as express.ErrorRequestHandler);
setInterval(() => {
  for (const [k, v] of sessions) if (v.expires < Date.now()) sessions.delete(k);
}, 60000).unref();
app.listen(Number(env.PORT || 3001), dev ? "127.0.0.1" : "0.0.0.0", () =>
  console.log("Digillion ready"),
);
