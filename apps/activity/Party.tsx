import Arena from "./Arena";
import Answer from "./Answer";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Users, Pickaxe } from "lucide-react";
import type { PartyView } from "../../packages/shared/party";
import { World } from "./World";

function guestId() {
  if (sessionStorage.guest) return sessionStorage.guest;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const s = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return (sessionStorage.guest = s.replace(
    /(.{8})(.{4})(.{4})(.{4})(.{12})/,
    "$1-$2-$3-$4-$5",
  ));
}
function Hearts({ value }: { value: number }) {
  return (
    <span className="hearts" aria-label={value + " hearts"}>
      {[0, 1, 2].map((i) => (
        <svg
          key={i}
          className={value > i ? "full" : "empty"}
          width="20"
          height="18"
          viewBox="0 0 11 10"
          shapeRendering="crispEdges"
        >
          <path
            fill="currentColor"
            d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1Z"
          />
          <path fill="#fff8" d="M2 2h2v1H3v1H2Z" />
        </svg>
      ))}
    </span>
  );
}
type Props = {
  post: (path: string, data: unknown) => Promise<any>;
  local: boolean;
  quiet: boolean;
  exit?: () => void;
};
export default function Party({ post, local, quiet, exit }: Props) {
  const [r, set] = useState<PartyView>(),
    [error, fail] = useState(""),
    [now, tick] = useState(Date.now()),
    [busy, wait] = useState(false),
    [confirm, ask] = useState(false);
  const offset = useRef(0),
    revision = useRef(0),
    sending = useRef(false);
  const phase = r?.phase,
    me = r?.players.find((p) => p.me),
    playing = phase === "play",
    ended = phase === "finished",
    lobby = phase === "lobby";
  const seconds = Math.max(0, ((r?.until || 0) - now) / 1000);
  const ring = !!r;
  const target = r?.players[r.active];
  function clear() {
    delete sessionStorage.room;
    if (local) history.replaceState({}, "", location.pathname);
    set(undefined);
    ask(false);
    fail("");
  }
  async function send(action: string, input = "", key = r?.code || "") {
    const poll = action === "view";
    if (sending.current) return;
    if (!poll) {
      sending.current = true;
      wait(true);
      fail("");
    }
    const version = ++revision.current;
    const sent = Date.now();
    try {
      const data: PartyView = await post("party", {
        action,
        guest: local ? guestId() : undefined,
        code: key,
        round: r?.round,
        match: r?.match,
        input,
      });
      if (version !== revision.current) return;
      if (action === "leave") {
        clear();
        if (exit) exit();
        else fail("You left the party.");
        return;
      }
      if (action === "answer") fail("");
      if (local) sessionStorage.room = data.code;
      offset.current = data.now - (sent + Date.now()) / 2;
      tick(Date.now() + offset.current);
      set(data);
      if (poll) fail((prev) => (prev.startsWith("Reconnecting") ? "" : prev));
    } catch (e) {
      if (version !== revision.current) return;
      const msg = (e as Error).message;
      if (msg.includes("expired") || msg.includes("Join the party")) clear();
      if (msg.startsWith("Try again") || msg.startsWith("Already used"))
        document
          .querySelector<HTMLInputElement>("input[name=answer]")
          ?.select();
      fail(poll && msg.includes("fetch") ? "Reconnecting…" : msg);
    } finally {
      if (!poll) {
        sending.current = false;
        wait(false);
      }
    }
  }
  useEffect(() => {
    delete sessionStorage.minerName;
    send("activity");
    const t = setInterval(() => tick(Date.now() + offset.current), 100);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!r) return;
    let active = true;
    let t: number;
    async function poll() {
      await send("view");
      if (active)
        t = window.setTimeout(poll, phase === "lobby" || ended ? 1100 : 600);
    }
    t = window.setTimeout(poll, 600);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [r?.code, r?.round, phase]);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (phase) fail("");
  }, [phase, r?.round]);
  return (
    <div
      className={
        "scene inside party " + (ring ? "cave " : "") + (quiet ? "quiet" : "")
      }
    >
      {!ring && <World depth={0} home={false} quiet={quiet} />}
      <header>
        <div className="logo flex items-center">
          <Pickaxe />
          Digillion
        </div>
        {r ? (
          <button
            onClick={() => (lobby || ended ? send("leave") : ask(!confirm))}
          >
            Leave party
          </button>
        ) : exit ? (
          <button onClick={exit}>
            <ArrowLeft />
            Daily
          </button>
        ) : (
          <span>Party mode</span>
        )}
      </header>
      <main className={ring && !lobby && !ended ? "in-match" : ""}>
        {ring && r && <Arena room={r} seconds={seconds} quiet={quiet} />}
        <article>
          {r && !me && (
            <p>Watching this match. You’ll join when a lobby seat opens.</p>
          )}
          {confirm && (
            <div className="line">
              Forfeit your place?
              <button onClick={() => send("leave")}>Leave now</button>
              <button onClick={() => ask(false)}>Stay</button>
            </div>
          )}
          {error && !ring && (
            <p className="notice" role="status">
              {error}
            </p>
          )}
          {error && ring && !playing && <p className="notice">{error}</p>}
          {!r ? (
            <>
              <h2>Cave Ring</h2>
              {error ? (
                <button
                  className="primary"
                  onClick={() => send("activity", "", "")}
                >
                  {error === "You left the party." ? "Rejoin" : "Retry"}
                </button>
              ) : (
                <p>Joining the Activity…</p>
              )}
            </>
          ) : (
            <>
              <div className="eyebrow">
                <Users size={18} />{" "}
                {lobby
                  ? "Cave Ring"
                  : "Question " + r.cycle + " · " + r.category}{" "}
                <span className="ml-auto">
                  {lobby ? r.players.length + " / 8" : ""}
                </span>
              </div>
              {lobby ? (
                <>
                  <h2>Party lobby</h2>
                  <p>
                    {local && exit
                      ? "Open another tab on this computer to join. "
                      : !local
                        ? "Friends who join this Activity enter automatically. "
                        : ""}
                    25 seconds per turn. Pass the same question clockwise. Each
                    answer can only be used once.
                  </p>
                </>
              ) : ended ? (
                <>
                  <h2>
                    {r.winners.length
                      ? r.winners.join(" & ") +
                        (r.winners.length > 1 ? " share the win!" : " wins!")
                      : "Everyone ran out of hearts"}
                  </h2>
                  <p>
                    {r.winners.length
                      ? "Final standings"
                      : "Draw · No winner this time"}
                  </p>
                </>
              ) : (
                <div className="turn">
                  <div className="line">
                    <strong>
                      {target?.me
                        ? "Your turn"
                        : target
                          ? target.name + "’s turn"
                          : "Player left"}
                    </strong>
                    {target && <Hearts value={target.hearts} />}
                  </div>
                  {r.used.length > 0 && (
                    <div className="used">
                      <strong>Used</strong>
                      {r.used
                        .slice()
                        .reverse()
                        .map((a) => (
                          <span key={a}>{a}</span>
                        ))}
                    </div>
                  )}
                  {phase === "countdown" ? (
                    <h2>Get ready…</h2>
                  ) : playing ? (
                    <>
                      <div className="track">
                        <div style={{ width: seconds * 4 + "%" }} />
                      </div>
                      <h2>{r.question}</h2>
                      {error && (
                        <p className="notice" role="status">
                          {error}
                        </p>
                      )}
                      {target?.me ? (
                        <Answer
                          ring
                          category={r.category}
                          lookup={(input) =>
                            post("party", {
                              action: "suggest",
                              guest: local ? guestId() : undefined,
                              code: r.code,
                              match: r.match,
                              round: r.round,
                              input,
                            })
                          }
                          key={r.round}
                          party
                          disabled={busy || !seconds}
                          submit={(value) => send("answer", value)}
                        />
                      ) : (
                        <p>
                          {me?.hearts
                            ? "Think of a different answer for your turn."
                            : "Out of hearts · Spectating"}
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <h2>
                        {!target
                          ? "Passing turn"
                          : target.result === "Correct"
                            ? "Safe!"
                            : "Time up · −1 ♥"}
                      </h2>
                      {target && (
                        <p>
                          {target.result === "Correct"
                            ? target.answer
                            : "One answer · " + r.example}
                        </p>
                      )}
                      <small>
                        {r.exhausted
                          ? "All answers found · New question"
                          : target?.result === "Time up"
                            ? "New question"
                            : "Passing clockwise"}{" "}
                        in {Math.ceil(seconds)}s
                      </small>
                    </>
                  )}
                </div>
              )}
              <div className="roster" hidden={ring && !ended && !lobby}>
                {r.players.map((p) => (
                  <div
                    key={p.name}
                    className={"line " + (p.hearts ? "" : "out")}
                  >
                    <div>
                      <strong>
                        {p.name}
                        {p.me ? " (you)" : ""}
                      </strong>
                      <small>
                        {lobby
                          ? p.host
                            ? "Host"
                            : "Joined"
                          : p.result
                            ? [p.result, p.answer].filter(Boolean).join(" · ")
                            : !p.hearts
                              ? "Out"
                              : p.locked
                                ? "Locked"
                                : "Ready"}
                      </small>
                    </div>
                    <Hearts value={p.hearts} />
                  </div>
                ))}
              </div>
              {(lobby || ended) &&
                (me?.host ? (
                  <button
                    disabled={busy || (lobby && r.players.length < 2)}
                    className="primary mt-6"
                    onClick={() => send(ended ? "rematch" : "start")}
                  >
                    {ended
                      ? "New match"
                      : r.players.length < 2
                        ? "Waiting for players"
                        : "Start game"}
                    <ArrowRight />
                  </button>
                ) : (
                  <p>Waiting for the host…</p>
                ))}
            </>
          )}
        </article>
      </main>
    </div>
  );
}
