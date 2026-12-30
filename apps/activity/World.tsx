import { useEffect, useRef } from "react";
// Hand-drawn sprites. Each character is one cell in the game world.
export const miner = [
  "     kkkkk    ",
  "    kyywwyk   ",
  "   kyyoowyyk  ",
  "   kyyyyyyyk  ",
  "  kooooooooook",
  "   kbbssssk   ",
  "  kkbsksksk   ",
  " krrksssss k  ",
  " krrekkkkk    ",
  " krrkyeeyk    ",
  " krrksqqqsk   ",
  "  kkkqggqk    ",
  "    kqkkqk    ",
  "   kbbkkbbk   ",
  "   kkkkkkkk   ",
];
export const pick = [
  "....kkkkk..",
  "...kwwwwgk.",
  "....kggwwgk",
  ".....kkgwwk",
  ".....kbkgwk",
  "....kbk.kwk",
  "...kbk..kgk",
  "..kbk....k.",
  ".kbk.......",
  "kbk........",
  ".k.........",
];
export const palette: Record<string, string> = {
  k: "#211721",
  b: "#80432c",
  s: "#ffbf80",
  y: "#ffda44",
  o: "#e98b22",
  w: "#fff9cb",
  q: "#315679",
  e: "#eb6334",
  g: "#7896ac",
  r: "#a4502a",
};
const symbols: Record<string, string[]> = {
  D: ["11110", "11011", "11011", "11011", "11011", "11011", "11110"],
  G: ["011110", "110011", "110000", "110111", "110011", "110011", "011110"],
  N: ["110011", "111011", "111011", "111111", "110111", "110111", "110011"],
  O: ["01110", "11011", "11011", "11011", "11011", "11011", "01110"],
  U: ["11011", "11011", "11011", "11011", "11011", "11011", "01110"],
  T: ["111111", "111111", "001100", "001100", "001100", "001100", "001100"],
  L: ["11000", "11000", "11000", "11000", "11000", "11000", "11111"],
  I: ["11", "11", "11", "11", "11", "11", "11"],
  E: ["11111", "11000", "11000", "11110", "11000", "11000", "11111"],
  R: ["11110", "11011", "11011", "11110", "11110", "11011", "11011"],
};
export function Title() {
  let x = 0;
  const pixels: string[] = [];
  for (const letter of "DIGILLION") {
    const grid = symbols[letter];
    grid.forEach((row, y) =>
      [...row].forEach((v, i) => {
        if (v === "1")
          pixels.push("M" + (x + i) * 4 + " " + y * 4 + "h4v4h-4Z");
      }),
    );
    x += grid[0].length + 1;
  }
  const d = pixels.join("");
  return (
    <svg
      role="img"
      aria-label="Digillion"
      className="title"
      viewBox={"-4 -4 " + (x * 4 + 4) + " 40"}
      shapeRendering="crispEdges"
    >
      <defs>
        <linearGradient id="gold" x2="0" y2="1">
          <stop stopColor="#fff8c2" offset="0" />
          <stop stopColor="#fff8c2" offset=".48" />
          <stop stopColor="#ffda67" offset=".48" />
          <stop stopColor="#ffcc49" offset="1" />
        </linearGradient>
      </defs>
      <path stroke="#201927" strokeWidth="6" transform="translate(0,5)" d={d} />
      <path stroke="#201927" strokeWidth="6" transform="translate(0,2)" d={d} />
      <path stroke="#201927" strokeWidth="6" d={d} />
      <path fill="#aa4b24" transform="translate(0,5)" d={d} />
      <path fill="#ec872c" transform="translate(0,3)" d={d} />
      <path fill="url(#gold)" d={d} />
    </svg>
  );
}
export function World({
  depth,
  home,
  quiet,
}: {
  depth: number;
  home: boolean;
  quiet: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    const reduced = quiet || matchMedia("(prefers-reduced-motion)").matches;
    let frame = 0;
    function draw() {
      const px = Math.max(
        2,
        Math.round(Math.min(c.clientWidth / 390, c.clientHeight / 210)),
      );
      const W = (c.width = Math.ceil(c.clientWidth / px)),
        H = (c.height = Math.ceil(c.clientHeight / px));
      const ground = home ? Math.round(H * 0.34) : 0;
      let seed = 753;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      function box(x: number, y: number, w: number, h: number, col: string) {
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
      }
      function sprite(rows: string[], x: number, y: number) {
        rows.forEach((r, j) =>
          [...r].forEach((v, i) => {
            if (palette[v]) box(x + i, y + j, 1, 1, palette[v]);
          }),
        );
      }
      const colors = [
        [
          "#231b22",
          "#31232a",
          "#412d2c",
          "#5e3c32",
          "#835038",
          "#b26a3b",
          "#ffc449",
        ],
        [
          "#1d1b24",
          "#2f2731",
          "#3b333a",
          "#534347",
          "#72554a",
          "#906040",
          "#ffac57",
        ],
        [
          "#181c27",
          "#242635",
          "#323445",
          "#3c4357",
          "#525b72",
          "#66728a",
          "#66e8ef",
        ],
        [
          "#171929",
          "#22233c",
          "#2f3050",
          "#434465",
          "#554f77",
          "#746b9c",
          "#bf90ff",
        ],
        [
          "#221929",
          "#342236",
          "#492e3d",
          "#653849",
          "#834658",
          "#ad5256",
          "#ff8eac",
        ],
        [
          "#25171c",
          "#391e25",
          "#50232a",
          "#692d2d",
          "#90382b",
          "#b34927",
          "#ff8841",
        ],
        [
          "#2a141b",
          "#40191d",
          "#62221e",
          "#92291b",
          "#be3818",
          "#ef581b",
          "#ffad27",
        ],
        [
          "#30181b",
          "#471b1c",
          "#6a2413",
          "#aa3514",
          "#e65512",
          "#ff941a",
          "#ffe551",
        ],
      ][depth];
      box(0, 0, W, H, colors[0]);
      const tile = 8;
      for (let y = ground; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          const edge = (Math.min(x, W - x - tile) / W) * (W < 300 ? 2.15 : 1);
          const dist = home ? (y - ground) / tile : 10;
          const level = Math.max(
            0,
            Math.floor(
              4.6 - edge * 19 + Math.sin(y * 0.08) * 0.8 + random() * 1.5,
            ),
            Math.floor(5 - dist + random() * 1.6),
          );
          const k = Math.min(5, level);
          box(x, y, tile, tile, colors[k]);
          for (let j = 0; j < 6; j++) {
            const u = x + Math.floor(random() * 7),
              v = y + Math.floor(random() * 7);
            box(
              u,
              v,
              1 + Math.floor(random() * 2),
              1,
              random() > 0.5 ? "rgba(0,0,0,.13)" : "rgba(255,216,180,.041)",
            );
          }
          if (k > 1 && dist > 3 && random() < 0.06 && edge < 0.21) {
            for (const [dx, dy] of [
              [1, 2],
              [4, 1],
              [3, 5],
              [6, 4],
            ]) {
              box(x + dx, y + dy, 2, 2, "#201725");
              box(x + dx, y + dy, 2, 1, colors[6]);
              box(x + dx, y + dy, 1, 1, "#fff4ab");
            }
          }
        }
      }
      if (home) {
        box(0, 0, W, ground, "#74c9f4");
        for (let i = 0; i < 6; i++)
          box(
            0,
            ground * (0.23 + i * 0.13),
            W,
            ground * 0.14,
            "rgba(255,254,203,.16)",
          );
        for (let i = 0; i < 9; i++) {
          const x = ((random() * W + frame * 0.35) % (W + 45)) - 35,
            y = random() * ground * 0.45 + 3;
          for (const [a, b, w, h] of [
            [0, 5, 29, 3],
            [4, 3, 22, 3],
            [9, 0, 10, 5],
            [18, 2, 4, 3],
          ])
            box(x + a, y + b, w, h, "#fffbe4");
          box(x + 3, y + 8, 23, 1, "#c3ebed");
        }
        for (let i = 0; i < 3; i++) {
          for (let x = 0; x < W; x++) {
            let m =
              ground * (0.24 - i * 0.06) +
              Math.sin(x * 0.047 + i * 5) * 4 +
              Math.cos(x * 0.13 + i) * 2 +
              Math.sin(x * 0.023) * 3;
            m = Math.max(1, Math.round(m));
            box(x, ground - m, 1, m, ["#86b8c5", "#57969b", "#306d70"][i]);
          }
        }
        function tree(x: number, h: number) {
          box(x - 1, ground - h * 0.88, 3, h * 0.88, "#543427");
          box(x, ground - h * 0.88, 1, h * 0.88, "#865332");
          for (let j = 0; j < 4; j++) {
            const a = h * 0.29 - j * h * 0.038;
            for (let y = 0; y < a; y++) {
              const w = Math.floor((a - y) * 0.95);
              const yy = ground - h * 0.2 - j * h * 0.18 - y;
              box(x - w, yy, 2 * w + 1, 1, "#163e40");
              box(x - w, yy, w + 1, 1, "#22634b");
              if (y > a * 0.28)
                box(x - w, yy, Math.max(1, w * 0.84), 1, "#3c8c4c");
              if (y > a * 0.6)
                box(x - w, yy, Math.max(1, w * 0.55), 1, "#80b946");
            }
          }
        }
        for (let x = 0; x < W; x += 4 + random() * 7)
          tree(Math.round(x), 9 + random() * 7);
        for (const x of [0.02, 0.09, 0.13, 0.89, 0.96, 0.995])
          tree(Math.round(W * x), ground * (0.36 + random() * 0.38));
        for (let x = 0; x < W; x += 2) {
          const h = Math.floor(random() * 3);
          box(x, ground - h, 2, h + 2, "#9ed837");
          box(x, ground + 2, 2, 2 + h, "#518c34");
          box(x, ground + 4 + h, 2, 1, "#3f5029");
          if (random() < 0.05) {
            box(x, ground - 4, 1, 4, "#548329");
            box(
              x - 1,
              ground - 5,
              3,
              2,
              random() < 0.5 ? "#fffbd3" : "#ff8758",
            );
          }
        }
        const pos = Math.round(W * 0.74);
        const swing = frame % 24;
        const lean = swing === 7 || swing === 8;
        sprite(miner, pos, ground - 16 + (lean ? 1 : 0));
        ctx.save();
        ctx.translate(pos + 12, ground - 4);
        ctx.rotate(
          swing < 5
            ? -swing * 0.12
            : swing < 7
              ? -0.6
              : swing < 11
                ? 0.75
                : swing < 15
                  ? 0.75 - (swing - 11) * 0.19
                  : 0,
        );
        sprite(pick, 0, -9);
        ctx.restore();
        if (swing >= 7 && swing < 15) {
          const t = swing - 7;
          for (let i = 0; i < 5; i++)
            box(
              pos + 23 + (i - 2) * t * 0.6,
              ground - 4 - ((i % 3) + 1) * t * 0.95 + 0.33 * t * t,
              1,
              1,
              i % 2 ? "#ffdb54" : "#815135",
            );
        }
        for (let i = 0; i < 3; i++) {
          const x = ((frame * 0.7 + i * 7) % (W + 34)) - 20,
            y = ground * 0.23 + Math.sin(frame * 0.09 + i) * 2 + i * 2;
          box(x, y, 1, 1, "#253c52");
          for (const side of [-1, 1])
            box(x + side, y + (frame % 6 < 3 ? -1 : 1), 1, 1, "#253c52");
        }
      }
      if (depth >= 6) {
        for (let x = 0; x < W; x += 4) {
          const y = H - 6 + Math.floor(Math.sin(x * 0.1 + frame * 0.3) * 2);
          box(x, y, 4, 10, "#ec5211");
          box(x, y, 4, 2, colors[6]);
        }
      }
    }
    const observer = new ResizeObserver(draw);
    observer.observe(c);
    draw();
    const timer =
      reduced || (!home && depth < 6)
        ? 0
        : window.setInterval(() => {
            if (!document.hidden) {
              frame++;
              draw();
            }
          }, 110);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [depth, home, quiet]);
  return (
    <canvas
      className={depth ? "world falling" : "world"}
      aria-hidden
      ref={ref}
    />
  );
}
