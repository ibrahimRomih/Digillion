import { bands } from "./Miner";
import { useEffect, useRef, useLayoutEffect, useState } from "react";
import type { PartyView } from "../../packages/shared/party";
import { miner, palette } from "./World";

const guard = [
  "     kkkkkkk     ",
  "    kvvvvvvvk    ",
  "   kvvxxvxxvvk   ",
  "   kvvvvvvvvvk   ",
  " kkkkkkkkkkkkkkk ",
  "kvvvvvvvvvvvvvvvk",
  " kkkkkkkkkkkkkkk ",
  "   kkkkkkkkkkk   ",
  "   kkoowkwookk   ",
  "   kkkkkkkkkkk   ",
  "    krrrrrrrk    ",
  "  kkkkrrrkkkkkk  ",
  "  kvvkkxkkxkvvk  ",
  "  kvvkkkkkkkvvk  ",
  "  kkkkkyykkkkkk  ",
  "    kvvvkvvvk    ",
  "    kkkk kkkk    ",
];
const colors = [
  "#ffcc53",
  "#5bdfc6",
  "#eb88bb",
  "#7ca7ff",
  "#be97ff",
  "#f18755",
  "#b6e676",
  "#f8f3ee",
];
const angle = (i: number, n: number) => (i * 2 * Math.PI) / n;
export default function Arena({
  room,
  seconds,
  quiet,
}: {
  room: PartyView;
  seconds: number;
  quiet: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { players, active, phase } = room;
  const n = players.length;
  const [[W, H], size] = useState([360, 212]);
  useLayoutEffect(() => {
    const el = canvas.current!.parentElement!;
    const observer = new ResizeObserver(() => {
      const pixel = Math.max(
        1.7,
        Math.min(4, el.clientHeight / 182, el.clientWidth / 232),
      );
      size([
        Math.round(el.clientWidth / pixel),
        Math.round(el.clientHeight / pixel),
      ]);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const cx = Math.round(W / 2),
    cy = Math.round(H * 0.47);
  const rx = Math.min(W * 0.37, H * 1.04),
    ry = H * 0.32;
  const pos = (i: number, n: number) => [
    cx + Math.cos(angle(i, n)) * rx,
    cy + Math.sin(angle(i, n)) * ry,
  ];
  const layer = Math.min(bands.length - 1, Math.floor((room.cycle - 1) / 2));
  const previous = useRef<number | null>(null);
  const shot = phase === "reveal" && players[active]?.result === "Time up";
  const targetAngle =
    active < 0 ? 0 : Math.atan2(pos(active, n)[1] - cy, pos(active, n)[0] - cx);
  const roster = players.map((p) => p.hearts).join("");
  useEffect(() => {
    const c = canvas.current!,
      g = c.getContext("2d")!;
    const start = performance.now();
    const from = previous.current ?? targetAngle;
    const turn = (targetAngle - from + Math.PI * 2) % (Math.PI * 2);
    const still = quiet || matchMedia("(prefers-reduced-motion)").matches;
    const box = (x: number, y: number, w: number, h: number, col: string) => {
      g.fillStyle = col;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    function glow(x: number, y: number, r: number, col: string) {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, col + "b0");
      grad.addColorStop(1, col + "00");
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function sprite(rows: string[], x: number, y: number, tint: string) {
      const paints: Record<string, string> = {
        ...palette,
        y: tint,
        v: "#64537e",
        x: "#b5a4cd",
        k: "#151224",
        r: "#e15544",
      };
      rows.forEach((row, j) =>
        [...row].forEach((key, i) => {
          if (paints[key]) box(x + i, y + j, 1, 1, paints[key]);
        }),
      );
    }
    const rock = document.createElement("canvas");
    rock.width = c.width;
    rock.height = c.height;
    let seed = 483;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // The whole playing field is excavated into the same strata used by solo.
    const stone = bands[layer];
    for (let y = 0; y < H; y += 7)
      for (let x = 0; x < W; x += 7) {
        const wall = Math.max(
          Math.abs((x + 3 - cx) / (rx * 1.2)),
          Math.abs((y + 3 - H / 2) / (H * 0.46)),
        );
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        const step =
          wall +
          0.05 * Math.cos(x * 0.16) +
          0.06 * rand() +
          0.05 * Math.sin(y * 0.17);
        const rim = step > 1 || d > 1.48;
        const ore =
          bands[
            Math.min(6, layer + Number(y > H * 0.81 + Math.sin(x * 0.04) * 6))
          ];
        const level = rim ? 2 + Math.floor(rand() * 2) : 1;
        box(x, y, 7, 7, ore[level]);
        if (!rim) box(x, y, 7, 7, rand() > 0.65 ? "#1d11196b" : "#1d111984");
        if (rim) box(x, y, 6, 1, "#ffdcaa29");
        for (let j = 0; j < 5; j++)
          box(
            x + rand() * 5,
            y + rand() * 6,
            2,
            1,
            j % 2 ? "#150e1b3a" : "#ffdfc012",
          );
        if (rim && rand() < 0.065) {
          for (const [u, v] of [
            [1, 2],
            [4, 1],
            [3, 5],
          ]) {
            box(x + u, y + v, 2, 2, ore[5]);
            box(x + u, y + v, 1, 1, "#fff3c3");
          }
        }
      }
    for (let i = 0; i < 750; i++) {
      const a = (i * Math.PI) / 375,
        x = cx + Math.cos(a) * rx,
        y = cy + Math.sin(a) * ry;
      box(x - 2, y - 1, 4, 3, "#1f151b");
      box(x - 1, y - 1, 3, 1, stone[4]);
      if (i % 18 === 0) box(x, y - 1, 2, 1, stone[5]);
    }
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24;
      box(
        cx + Math.cos(a) * rx * 0.77,
        cy + Math.sin(a) * ry * 0.77,
        2,
        1,
        stone[3],
      );
    }
    for (const x of [Math.round(cx - rx * 1.17), Math.round(cx + rx * 1.17)]) {
      for (const y of [H * 0.2, H * 0.79]) {
        box(x - 4, y - 12, 9, 26, "#271620");
        box(x - 3, y - 11, 6, 24, "#75402c");
        box(x - 2, y - 11, 1, 24, "#bc7541");
        for (const v of [-11, 8]) {
          box(x - 4, y + v, 9, 3, "#403442");
          box(x - 3, y + v, 7, 1, "#8c7b72");
        }
      }
    }
    rock.getContext("2d")!.drawImage(c, 0, 0);
    function draw() {
      const t = still ? 4 : (performance.now() - start) / 1000;
      const clock = still ? 0 : performance.now() / 1000;
      g.drawImage(rock, 0, 0);
      for (const [x, y] of [
        [cx - rx * 1.17, H * 0.2],
        [cx + rx * 1.17, H * 0.2],
        [cx - rx * 1.17, H * 0.79],
        [cx + rx * 1.17, H * 0.79],
      ]) {
        glow(x, y, 28 + Math.sin(clock * 6 + x) * 3, "#ff8038");
        box(x - 2, y, 5, 9, "#2a1623");
        box(x - 1, y, 2, 8, "#a05733");
        box(x - 3, y - 4, 7, 6, "#f67831");
        box(x - 2, y - 6, 5, 7, "#ffbe4f");
        box(x - 1, y - 7 + Math.sin(clock * 9 + y) * 2, 3, 7, "#fff6ad");
      }
      const rot = from + turn * (1 - Math.pow(1 - Math.min(1, t / 0.45), 3));
      previous.current = rot;
      const [tx, ty] = pos(Math.max(0, active), n);
      const range = Math.hypot(tx - cx, ty - cy);
      const firing = shot && t < 0.48;
      if (active >= 0 && phase !== "finished") {
        g.save();
        g.translate(cx, cy);
        g.rotate(rot);
        for (let i = 22; i < range - 11; i += 6) box(i, 0, 3, 1, "#f28a6999");
        g.restore();
      }
      players.forEach((p, i) => {
        const [x, y] = pos(i, n);
        const selected = i === active && phase !== "finished";
        if (selected) glow(x, y, 24, shot ? "#ff4236" : "#ffbf32");
        box(x - 10, y + 7, 20, 3, "#180f20");
        if (!p.hearts) g.globalAlpha = 0.38;
        g.save();
        g.translate(Math.round(x), Math.round(y));
        if (x > cx) g.scale(-1, 1);
        sprite(
          miner,
          -7,
          -8 +
            Math.round(Math.sin(clock * 3 + i) * 0.65) +
            (selected && shot && t > 0.35 && t < 0.65 ? -4 : 0),
          colors[i],
        );
        g.restore();
        g.globalAlpha = 1;
        if (selected) {
          const top = y - 18 + Math.sin(clock * 5) * 1.5;
          for (let j = 0; j < 4; j++)
            box(x - 3 + j, top + j, 7 - j * 2, 1, "#ffdf6c");
        }
      });
      box(cx - 11, cy + 7, 22, 4, "#171321");
      g.save();
      g.translate(cx, cy);
      if (Math.cos(rot) < 0) g.scale(-1, 1);
      sprite(guard, -8, -9, "#ffa12d");

      // Shift the eyes and brim toward the selected seat, including a rear view.
      box(-5, -1, 11, 1, "#151224");
      if (Math.sin(rot) < -0.74) {
        box(-5, -2, 11, 3, "#31273f");
        box(-4, -1, 8, 1, "#574469");
      } else {
        const look = Math.abs(Math.cos(rot)) > 0.44 ? 2 : 0;
        box(-3 + look, -1, 2, 1, "#ffd067");
        box(1 + look, -1, 2, 1, "#fff7bf");
        if (look) box(6, -4, 5, 2, "#64537e");
      }
      g.restore();
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      const recoil = firing && t < 0.16 ? 3 : 0;
      box(5 - recoil, -3, 16, 6, "#120f1e");
      box(7 - recoil, -2, 13, 3, "#8d869e");
      box(8 - recoil, -2, 10, 1, "#e7dbdf");
      box(10 - recoil, -3, 3, 6, "#d6903c");
      box(17 - recoil, -3, 3, 6, "#fed061");
      if (firing) {
        const distance = 20 + Math.min(1, t / 0.38) * (range - 20);
        glow(distance, 0, 15, "#ff9d32");
        box(distance - 9, -2, 11, 4, "#ffac39");
        box(distance - 6, -1, 9, 2, "#fff7cf");
      }
      g.restore();
      if (shot && t > 0.36 && t < 1) {
        const p = (t - 0.36) * 35;
        for (let i = 0; i < 15; i++)
          box(
            tx + p * Math.cos(i * 3),
            ty + p * Math.sin(i * 3),
            2,
            2,
            i % 2 ? "#ffc447" : "#ff6058",
          );
      }
    }
    draw();
    const id = still ? 0 : window.setInterval(draw, 35);
    return () => clearInterval(id);
  }, [n, roster, active, phase, quiet, shot, targetAngle, W, H, layer]);
  return (
    <div className="arena" aria-label="Cave ring">
      <canvas width={W} height={H} ref={canvas} aria-hidden />
      {players.map((p, i) => {
        const [x, y] = pos(i, n);
        return (
          <div
            key={p.name}
            className={"seat " + (i === active ? "aimed" : "")}
            style={{
              left: (x / W) * 100 + "%",
              top: ((y + 11) / H) * 100 + "%",
            }}
          >
            <span title={p.name}>{p.me ? "You" : p.name}</span>
            <b aria-label={p.hearts + " hearts"}>
              {"♥".repeat(p.hearts)}
              <em>{"♥".repeat(3 - p.hearts)}</em>
            </b>
          </div>
        );
      })}
      {active >= 0 && phase !== "finished" && (
        <strong
          style={{ left: Math.sin(targetAngle) < -0.92 ? "63%" : "50%" }}
          className={"ringClock " + (seconds <= 5 ? "urgent" : "")}
        >
          {phase === "reveal" ? (shot ? "0" : "✓") : Math.ceil(seconds)}
        </strong>
      )}
    </div>
  );
}
