import { useEffect, useRef } from "react";
import { miner, pick, palette } from "./World";

// Coordinates are in world pixels. The tunnel exists above the cut and intact rock below it.
export const bands = [
  ["Topsoil", "#59322c", "#76402f", "#965237", "#bc7843", "#ffd15b"],
  ["Slate", "#303447", "#434b60", "#59677c", "#8190a0", "#63eadf"],
  ["Amethyst", "#342842", "#47315e", "#654982", "#8f65ad", "#df9cff"],
  ["Copper", "#482936", "#67363d", "#8f4541", "#ba6349", "#ffac6c"],
  ["Basalt", "#262333", "#3c303b", "#53404b", "#665260", "#ff8144"],
  ["Magma", "#3a1d24", "#582322", "#852e22", "#c84c23", "#ffb22f"],
  ["Core", "#48221b", "#80321b", "#bc5218", "#ee8026", "#fff68c"],
];
const band = (meters: number) =>
  bands[Math.max(0, Math.min(6, Math.floor(meters / 65)))];
function noise(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export default function Miner({
  meters,
  quiet,
}: {
  meters: number;
  quiet: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const position = useRef(meters);
  const target = useRef(meters);
  useEffect(() => {
    target.current = meters;
  }, [meters]);
  useEffect(() => {
    const c = canvas.current!,
      ctx = c.getContext("2d")!;
    const still = quiet || matchMedia("(prefers-reduced-motion)").matches;
    let start = 0,
      from = position.current,
      to = from,
      duration = 0,
      frame = 0,
      last = 0;
    function render(now: number) {
      if (to !== target.current) {
        from = position.current;
        to = target.current;
        start = now;
        duration = still || to < from ? 0 : 470 + Math.sqrt(to - from) * 170;
      }
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      const digging = progress < 1;
      const f = Math.max(0, (progress - 0.15) / 0.85);
      const traveled = f * f * (3 - 2 * f);
      const distance = (position.current = from + (to - from) * traveled);
      if (!c.clientHeight) return;
      const small =
        c.clientWidth <= 960 &&
        !matchMedia("(min-width:620px) and (max-height:720px)").matches;
      const scale = small ? 2 : Math.max(2, Math.round(c.clientWidth / 420));
      const W = Math.ceil(c.clientWidth / scale),
        H = Math.ceil(c.clientHeight / scale);
      if (c.width !== W || c.height !== H) {
        c.width = W;
        c.height = H;
      }
      const t = still ? 0 : now / 1000;
      const center = Math.round(W * (small ? 0.5 : 0.205));
      const half = Math.max(19, Math.min(31, Math.round(W * 0.066)));
      const cut = Math.round(distance * 3);
      const lag = Math.round(
        Math.min(H * 0.14, (to - from) * 0.65) * Math.sin(Math.PI * traveled),
      );
      const foot = Math.round(H * 0.63) + lag;
      const camera = cut - foot;
      c.dataset.meters = String(Math.round(distance));
      function rect(x: number, y: number, w: number, h: number, color: string) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
      }
      function sprite(rows: string[], x: number, y: number) {
        rows.forEach((line, j) =>
          [...line].forEach((v, i) => {
            if (palette[v]) rect(x + i, y + j, 1, 1, palette[v]);
          }),
        );
      }
      function glow(x: number, y: number, r: number, color: string) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color + "aa");
        g.addColorStop(1, color + "00");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      rect(0, 0, W, H, "#18151f");
      const edge = small ? W : Math.ceil(W * 0.53);
      // Generate the visible section from stable tile coordinates, including seams across strata.
      for (let wy = Math.floor(camera / 8) * 8; wy < camera + H; wy += 8) {
        const y = wy - camera;
        for (let x = 0; x < edge; x += 8) {
          const v = noise(x, wy);
          const rock = band((wy + Math.sin(x / 21) * 8 + v * 8) / 3);
          const shade = v < 0.21 ? 1 : v < 0.78 ? 2 : 3;
          rect(x, y, 8, 8, rock[shade]);
          rect(x, y, 6, 1, "#fff0cc11");
          rect(x + 2, y + 7, 6, 1, "#160d1a24");
          for (let i = 0; i < 5; i++)
            rect(
              x + Math.floor(noise(x + i, wy + 3) * 7),
              y + Math.floor(noise(x + 6, wy + i) * 7),
              2,
              1,
              i % 2 ? "#170e1b33" : "#ffdcad17",
            );
          if (v > 0.951) {
            for (const [dx, dy] of [
              [1, 2],
              [5, 1],
              [3, 5],
            ]) {
              rect(x + dx, y + dy, 2, 3, rock[1]);
              rect(x + dx, y + dy, 2, 2, rock[5]);
              rect(x + dx, y + dy, 1, 1, "#fff2bf");
            }
          }
        }
        if (wy < cut) {
          const h = Math.min(8, cut - wy);
          const left = center - half + Math.floor(noise(12, wy) * 4),
            right = center + half - Math.floor(noise(31, wy) * 4);
          rect(left, y, right - left, h, "#120f19");
          rect(
            left + 3,
            y,
            right - left - 6,
            h,
            noise(9, wy) > 0.5 ? "#211b26" : "#241e29",
          );
          rect(
            left + 5,
            y + 1,
            Math.floor(half * 1.4),
            Math.min(h, 2),
            "#160e1828",
          );
          rect(left - 2, y, 2, h, "#110c1788");
          rect(right, y, 2, h, "#110c1788");
          if (wy % 48 === 0 && wy + 8 < cut) {
            const tx = right - 5;
            rect(tx, y + 4, 6, 2, "#905034");
            rect(tx, y + 1, 2, 6, "#5b3124");
            glow(tx, y, 15 + Math.sin(t * 7 + wy), "#ffad40");
            rect(tx - 1, y - 2, 4, 4, "#ff8c22");
            rect(tx, y - 4 + Math.sin(t * 10 + wy), 2, 5, "#fff5a4");
          }
        }
      }
      // Depth ticks stay attached to the rock, even while the camera catches up.
      for (let m = Math.floor(camera / 15) * 5; m * 3 < camera + H; m += 5) {
        const y = m * 3 - camera;
        const x = center - half - 6;
        rect(x - 2, y, 3, 1, "#f5d2a785");
        if (m % 25 === 0 && m >= 0) {
          rect(x - 7, y, 8, 1, "#ffe9b4");
          rect(x - 38, y - 5, 30, 11, "#18131ee0");
          ctx.fillStyle = "#fff0cc";
          ctx.font = "bold 8px monospace";
          ctx.textAlign = "right";
          ctx.fillText(m + "m", x - 10, y + 3);
        }
      }
      const hue = band(distance)[5];
      rect(center - half + 4, foot, 2 * half - 8, 1, "#f1ac55");
      const phase = digging ? ((now - start) / 290) % 1 : 0;
      const hit = digging && phase > 0.48;
      const mx = center - 9;
      sprite(miner, mx, foot - 15 + (hit ? 1 : 0));
      ctx.save();
      ctx.translate(mx + 12, foot - 6);
      ctx.rotate(
        digging
          ? -0.74 + 2.18 * Math.sin(phase * Math.PI)
          : 0.08 * Math.sin(t * 2),
      );
      sprite(pick, 0, -9);
      ctx.restore();
      glow(mx + 10, foot - 12, 13, "#ffd65a");
      if (digging) {
        for (let j = 0; j < 23; j++) {
          const p = ((now - start + j * 24) % 470) / 470;
          const x = center + 4 + Math.sin(j * 43) * p * half * 0.75;
          rect(
            x,
            foot - 1 - Math.sin(p * Math.PI) * (3 + (j % 10)),
            (j % 2) + 1,
            2,
            j % 3 ? band(distance)[4] : hue,
          );
        }
      }
      if (!small) {
        const fade = ctx.createLinearGradient(W * 0.28, 0, edge, 0);
        fade.addColorStop(0, "#18151f00");
        fade.addColorStop(0.83, "#18151ff4");
        fade.addColorStop(1, "#18151f");
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, W, H);
      }
    }
    function loop(now: number) {
      if (
        !document.hidden &&
        now - last > (duration && now - start < duration ? 16 : 85)
      ) {
        render(now);
        last = now;
      }
      frame = requestAnimationFrame(loop);
    }
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [quiet]);
  return <canvas className="digger" ref={canvas} aria-label="Mine shaft" />;
}
export function layer(meters: number) {
  return band(meters)[0];
}
