import Answer, { useKeyboard } from "./Answer";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { motion, animate, MotionConfig } from "framer-motion";
import {
  Users,
  Pickaxe,
  Compass,
  Trophy,
  Settings2,
  ArrowRight,
  Timer,
  Layers,
  HelpCircle,
  X,
  Copy,
  Check,
  ArrowLeft,
  RotateCw,
  UserRound,
  ChevronDown,
} from "lucide-react";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/press-start-2p";
import "@fontsource/pixelify-sans/700.css";
import { Title, World } from "./World";
import Miner, { layer } from "./Miner";
import Party from "./Party";
import { yearFact } from "../../packages/question-engine/suggest";
import { dailyView, dailySuggestions, dailyMaximum, examples } from "./daily";
import type { Player } from "../../packages/shared/index";
let player: Player;
import "./style.css";
import "./pixel.css";
import "./party.css";
import "./controls.css";
import "./arena.css";
import {
  day,
  tiers,
  tier,
  numberOf,
  type View,
  type Row,
} from "../../packages/shared/index";
let token = "",
  local = false;
let soloOnly = false;
function solo() {
  soloOnly = true;
  local = true;
  player = { id: "browser", name: "Explorer", avatar: "", guild: "" };
}
function message(e: unknown) {
  const data = e as {
    code?: number;
    message?: string;
    data?: { message?: string };
  };
  const detail =
    data?.message || data?.data?.message || (typeof e === "string" ? e : "");
  const reason =
    typeof detail === "string" && detail !== "[object Object]"
      ? detail.slice(0, 180)
      : "Please reopen Digillion in Discord.";
  return typeof data?.code === "number"
    ? reason + " (Discord " + data.code + ")"
    : reason;
}
async function step<T>(
  label: string,
  task: () => Promise<T>,
  ms = 15000,
): Promise<T> {
  let timer: number | undefined;
  try {
    return await Promise.race([
      task(),
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(
          () => reject(Error("Timed out. Please try again.")),
          ms,
        );
      }),
    ]);
  } catch (e) {
    throw Error(label + " — " + message(e));
  } finally {
    window.clearTimeout(timer);
  }
}
async function post(path: string, data: unknown) {
  const res = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: token },
    body: JSON.stringify(data),
  });
  if (path === "auth" && !res.ok)
    throw Error(
      (await res.json().catch(() => null))?.error ||
        "Sign-in service unavailable (" + res.status + ").",
    );
  if (path === "party" && res.status !== 401 && !res.ok)
    throw Error((await res.json()).error || "Party unavailable");
  if (!res.ok)
    throw Error(
      res.status === 401
        ? "Session ended. Reload to sign in."
        : "Could not save. Check your connection or input and try again.",
    );
  return res.json();
}
async function login() {
  const { dev, client, partyOnly } = await (await fetch("/api/config")).json();
  if (partyOnly) {
    return true;
  }
  local = dev;
  localStorage.removeItem("quiet");
  if (dev) {
    player = { id: "local", name: "Explorer", guild: "", avatar: "" };
    return;
  }
  if (!new URLSearchParams(location.search).get("frame_id")) {
    solo();
    return;
  }
  const { DiscordSDK } = await import("@discord/embedded-app-sdk");
  const sdk = new DiscordSDK(client);
  await step("Connecting to Discord", () => sdk.ready());
  const { code } = await step(
    "Discord authorization",
    () =>
      sdk.commands.authorize({
        client_id: client,
        response_type: "code",
        state: crypto.randomUUID(),
        prompt: "none",
        scope: ["identify"],
      }),
    90000,
  );
  const auth = await step(
    "Account verification",
    () =>
      post("auth", {
        code,

        instanceId: sdk.instanceId,
      }),
    25000,
  );
  await step("Discord authentication", () =>
    sdk.commands.authenticate({ access_token: auth.access_token }),
  );
  token = auth.token;
  player = auth.user;
}
const colors = [
  "#acaabb",
  "#c2cadc",
  "#74e5bc",
  "#76b7ff",
  "#bf93ff",
  "#ff8dc8",
  "#ffc078",
];
const ranges = ["", "1–20", "21–40", "41–60", "61–80", "81–95", "96–100"];
const sum = (rows: Row[]) => rows.reduce((n, x) => n + x.points, 0);
function Spark({ i }: { i: number }) {
  const rays = [4, 4, 5, 6, 8, 10, 12][i];
  return (
    <svg
      viewBox="-16 -16 32 32"
      className="spark"
      aria-hidden
      style={{ color: colors[i] }}
    >
      <polygon
        fill="currentColor"
        points={Array.from({ length: rays * 2 }, (_, j) => {
          let a = (j * Math.PI) / rays,
            r = j % 2 ? 4 + (j % 3) : j % 4 === 0 ? 15 : 11;
          return [Math.sin(a) * r, Math.cos(a) * r].join(",");
        }).join(" ")}
      />
      {i >= 4 && <circle r={i === 6 ? 4 : 2} fill="#fff" />}
    </svg>
  );
}
function Counter({ points }: { points: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const a = animate(0, points, {
      duration:
        matchMedia("(prefers-reduced-motion)").matches || sessionStorage.quiet
          ? 0
          : 0.65,
      onUpdate: (v) => {
        if (el.current) el.current.textContent = String(Math.round(v));
      },
    });
    return () => a.stop();
  }, [points]);
  return <span ref={el}>{points}</span>;
}
function App() {
  const [lan, setLan] = useState(false);
  const [v, set] = useState<View>(),
    [page, go] = useState(
      new URLSearchParams(location.search).has("party") || sessionStorage.room
        ? "Party"
        : "Daily",
    ),
    [now, tick] = useState(Date.now()),
    [error, err] = useState(""),
    [quiet, mute] = useState(!!sessionStorage.quiet),
    [copied, copy] = useState(false);
  const busy = useRef(false),
    offset = useRef(0);
  async function call(
    action = "view",
    index = v?.rows.length ?? 0,
    input = "",
    date = v?.date ?? day(),
  ) {
    if (busy.current) return;
    busy.current = true;
    err("");
    try {
      const data = dailyView(player, action, index, input, date);
      offset.current = data.now - Date.now();
      tick(data.now);
      set(data);
      if (v && data.date !== v.date && page !== "Party") go("Daily");
      else if (!data.question && page === "Play" && !data.rows.length)
        go("Daily");
      else if (page === "Party" || (!v && !local)) return;
      else if (data.question) go("Play");
      else if (action === "answer" || page === "Play") go("Reveal");
    } catch (e) {
      err(message(e));
    } finally {
      busy.current = false;
    }
  }
  useEffect(() => {
    login()
      .then((only) => {
        if (only) return setLan(true);
        if (!local) go("Party");
        else if (soloOnly) go("Daily");
        return call();
      })
      .catch((e) => err(message(e)));
    const t = setInterval(() => tick(Date.now() + offset.current), 200);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (
      v &&
      !error &&
      ((v.deadline && now >= v.deadline) ||
        new Date(now).toISOString().slice(0, 10) !== v.date)
    )
      call();
  }, [now]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  useKeyboard(page, () => {
    if (!v?.question && !lan && page !== "Party") go("Daily");
  });
  useEffect(() => {
    function replay(e: KeyboardEvent) {
      if (
        !lan &&
        v?.rows.length &&
        ["Daily", "Results", "Reveal"].includes(page) &&
        e.key.toLowerCase() === "r" &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      )
        void call("restart");
    }
    window.addEventListener("keydown", replay);
    return () => window.removeEventListener("keydown", replay);
  }, [page, v, lan]);
  if (lan) return <Party post={post} local quiet={quiet} />;
  if (!soloOnly && page === "Party" && v)
    return (
      <Party
        post={post}
        local={local}
        quiet={quiet}
        exit={() => {
          if (local) history.replaceState({}, "", location.pathname);
          go(v.question ? "Play" : "Daily");
        }}
      />
    );
  if (!v)
    return (
      <div
        className="loading"
        style={{ padding: 24, textAlign: "center", gap: 16 }}
      >
        {error ? (
          <>
            <h2>Digillion</h2>
            <p role="alert" style={{ maxWidth: 480, overflowWrap: "anywhere" }}>
              {error}
            </p>
            <button className="primary" onClick={() => location.reload()}>
              Retry sign-in
            </button>
            <button
              onClick={() => {
                solo();
                go("Daily");
                void call();
              }}
            >
              Play solo
            </button>
          </>
        ) : (
          "Packing gear…"
        )}
      </div>
    );
  const { rows, date, user, board, archive } = v,
    n = rows.length,
    last = rows.at(-1),
    done = n === 7,
    num = numberOf(date);
  const clock = new Date(Date.parse(date) + 86400000 - now)
    .toISOString()
    .slice(11, 19);
  const time = Math.max(0, v.deadline - now) / 1000;
  const stats = (label: string, value: React.ReactNode) => (
    <div className="line" key={label}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
  const detail = (a: Row[], d: string) =>
    a.map((r, i) => (
      <details key={i}>
        <summary>
          <span>{r.input || "No answer"}</span>
          <b style={{ color: colors[tier(r.points)] }}>
            {tiers[tier(r.points)]} · {r.points}
          </b>
          <ChevronDown />
        </summary>
        <p>{r.question}</p>
        {r.canonical ? (
          <p>
            Accepted as {r.canonical} {r.explanation}
          </p>
        ) : (
          <p>No match</p>
        )}
      </details>
    ));
  const guide = (
    <div className="scale">
      {tiers.slice(1).map((t, j) => (
        <div key={t}>
          <Spark i={j + 1} />
          <div>
            {t}
            <small>{ranges[j + 1]} pts</small>
          </div>
        </div>
      ))}
    </div>
  );
  const nav = ["Daily", "Profile"];
  const primary = (label: string, fn: () => void) => (
    <button className="primary" onClick={fn}>
      {label}
      <ArrowRight />
    </button>
  );
  const home = page === "Daily";
  const mining = ["Play", "Reveal", "Results"].includes(page);
  const meters = sum(rows) + n;
  const maximum = dailyMaximum();
  return (
    <MotionConfig reducedMotion={quiet ? "always" : "user"}>
      <div
        className={
          "scene " +
          (home ? "home" : mining ? "inside descent" : "inside") +
          (quiet ? " quiet" : "")
        }
      >
        {mining ? (
          <Miner meters={meters} quiet={quiet} />
        ) : (
          <World depth={0} home={home} quiet={quiet} />
        )}
        <header>
          <button
            className="logo"
            disabled={!!v.question}
            onClick={() => go("Daily")}
          >
            <Pickaxe />
            Digillion
          </button>
          {!v.question && (
            <nav>
              {nav.map((t, i) => (
                <button
                  className={page === t ? "selected" : ""}
                  key={t}
                  onClick={() => {
                    go(t);
                  }}
                >
                  {[<Compass />, <UserRound />][i]}
                  {t}
                </button>
              ))}
            </nav>
          )}
          <div className="tools">
            {v.question ? (
              <b>
                {sum(rows)} / {maximum}
              </b>
            ) : (
              <>
                <button aria-label="Settings" onClick={() => go("Settings")}>
                  <Settings2 />
                </button>
                <button
                  className="avatar"
                  aria-label="Profile"
                  onClick={() => go("Profile")}
                >
                  {user.avatar ? <img src={user.avatar} /> : <UserRound />}
                </button>
              </>
            )}
          </div>
        </header>
        {error && (
          <button role="alert" onClick={() => call()}>
            {error} ↻
          </button>
        )}
        <motion.main
          key={page + n}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
        >
          {home ? (
            <>
              <div className="sky">
                <Title />
              </div>
              <section className="hero">
                <div className="eyebrow">
                  <i />
                  Daily challenge <span>#{num}</span>
                  <i />
                </div>

                <p>
                  Knowledge is common.
                  <br />
                  <strong>Rare knowledge is power.</strong>
                </p>
                <div className="facts">
                  <Layers />7 questions <i /> <Timer />
                  25s each <i /> <Trophy />
                  {maximum} pts
                </div>
                <div className="actions">
                  {v.available ? (
                    primary(
                      done ? "View results" : n ? "Resume" : "Play daily",
                      () => (done ? go("Results") : call("next")),
                    )
                  ) : (
                    <p>Next challenge pending review</p>
                  )}
                  {!soloOnly && (
                    <button
                      className="party-launch"
                      onClick={() => go("Party")}
                    >
                      <Users />
                      Party mode
                    </button>
                  )}
                  <button onClick={() => go("How to play")}>
                    <HelpCircle /> How to play
                  </button>
                </div>
                <div className="shortcuts">
                  <kbd>Enter</kbd> Daily{" "}
                  {soloOnly ? (
                    " · Open in Discord for parties"
                  ) : (
                    <>
                      <kbd>P</kbd> Party
                    </>
                  )}{" "}
                  <kbd>← →</kbd> Move
                </div>
                {n > 0 && (
                  <button className="shortcuts" onClick={() => call("restart")}>
                    <kbd>R</kbd> Start over
                  </button>
                )}
              </section>
              <footer>
                <span>
                  <RotateCw />
                  Resets in <b>{clock}</b>
                </span>
                <span>
                  {new Date(date).toLocaleDateString("en-US", {
                    timeZone: "UTC",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </footer>
            </>
          ) : (
            <article>
              {mining && (
                <div className="depth">
                  <div>
                    <Pickaxe size={18} />
                    {layer(meters)}
                    <span>{meters} m</span>
                  </div>
                  <div>
                    {Array.from({ length: 7 }, (_, i) => i).map((s, i) => (
                      <i key={s} className={n > i ? "lit" : ""} />
                    ))}
                  </div>
                </div>
              )}
              {!v.question && (
                <button className="back" onClick={() => go("Daily")}>
                  <ArrowLeft /> Daily
                </button>
              )}
              {page === "Play" && v.question ? (
                <>
                  <div className="eyebrow">
                    {v.category} · {n + 1} / 7{" "}
                    <b className="ml-auto">{Math.ceil(time)}s</b>
                  </div>
                  <div className="track">
                    <div style={{ width: time * 4 + "%" }} />
                  </div>
                  <h2>{v.question}</h2>
                  <Answer
                    key={n}
                    category={v.category}
                    lookup={(value) => dailySuggestions(n, value)}
                    submit={(value) => call("answer", n, value)}
                  />
                </>
              ) : page === "Reveal" && last ? (
                <>
                  <div className="eyebrow">
                    Question {n} / 7 · {last.category}
                  </div>
                  <p>{last.question}</p>
                  <h2>
                    {last.canonical || last.input || "Time up or skipped"}
                  </h2>
                  <h3 style={{ color: colors[tier(last.points)] }}>
                    <Spark i={tier(last.points)} />
                    {last.points ? tiers[tier(last.points)] : "Incorrect"} · +
                    <Counter points={last.points} /> pts · +{last.points + 1} m
                  </h3>
                  <p>
                    {last.points ? (
                      ["Numbers", "Mathematics", "Calendar"].includes(
                        last.category,
                      ) ? (
                        "Correct · Fixed puzzle score"
                      ) : (
                        "Correct · Estimated rarity"
                      )
                    ) : (
                      <>
                        {last.category === "Calendar" && yearFact(last.input)}{" "}
                        Valid answers include{" "}
                        {examples(n - 1)
                          .slice(0, 4)
                          .join(", ")}
                        .
                      </>
                    )}
                  </p>
                  {!last.points && examples(n - 1).length > 4 && (
                    <details className="solutions">
                      <summary>All {examples(n - 1).length} answers</summary>
                      <p>{examples(n - 1).join(" · ")}</p>
                    </details>
                  )}
                  {primary(done ? "See results" : "Next question", () =>
                    done ? go("Results") : call("next"),
                  )}
                  <div className="shortcuts">
                    <kbd>Enter</kbd> Continue <kbd>Esc</kbd> Menu
                  </div>
                </>
              ) : (
                <>
                  <h2>{page}</h2>
                  {page === "How to play" && (
                    <>
                      <p>
                        Find a correct answer few others will think of. Type one
                        answer in 25 seconds. The rarer it is, the more you
                        score.
                      </p>
                      {guide}
                      <p>
                        Misses and skips score zero. Dig one metre per round
                        plus one per point. Your progress stays on this device
                        until midnight UTC. Reloading keeps the timer running.
                        Familiar answers earn fewer points. Less obvious answers
                        earn more. We estimate which answers players will think
                        of first. Number and calendar puzzles give fixed points.
                      </p>
                      {primary("Back to daily", () => go("Daily"))}
                    </>
                  )}
                  {page === "Results" && (
                    <>
                      <h3>
                        Descent complete · <Counter points={sum(rows)} /> /{" "}
                        {maximum}
                      </h3>
                      {primary("Play again · R", () => call("restart"))}
                      <p>#{num} · Saved until midnight UTC</p>
                      {detail(rows, date)}
                      <button
                        className="primary mt-6"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              [
                                "DIGILLION #" + num,
                                rows
                                  .map(
                                    (r) =>
                                      [
                                        "⬜",
                                        "⬛",
                                        "🟩",
                                        "🟦",
                                        "🟪",
                                        "🟥",
                                        "🟨",
                                      ][tier(r.points)],
                                  )
                                  .join(" "),
                                "Score: " + sum(rows) + "/" + maximum,
                              ].join("\n"),
                            );
                            copy(true);
                          } catch {
                            err("Clipboard unavailable");
                          }
                        }}
                      >
                        {copied ? <Check /> : <Copy />}{" "}
                        {copied ? "Copied" : "Copy results"}
                      </button>
                    </>
                  )}
                  {page === "Profile" && (
                    <>
                      <h3>{user.name}</h3>
                      {stats("Today", date)}
                      {stats("Questions", n + " / 7")}
                      {stats(
                        "Correct",
                        rows.filter((r) => r.points > 0).length,
                      )}
                      {stats("Depth", meters + " m")}
                      {stats("Score", sum(rows) + " / " + maximum)}
                      <p>Only today’s run is saved on this device.</p>
                    </>
                  )}
                  {page === "Settings" && (
                    <>
                      {stats(
                        "Reduce motion",
                        <button
                          onClick={() => {
                            sessionStorage.quiet = quiet ? "" : "yes";
                            mute(!quiet);
                          }}
                        >
                          {quiet ? "On" : "Off"}
                        </button>,
                      )}
                      <p>
                        {local
                          ? "Local practice · Saved on this computer"
                          : "Discord · " + user.name}
                      </p>
                    </>
                  )}
                </>
              )}
            </article>
          )}
        </motion.main>
      </div>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
