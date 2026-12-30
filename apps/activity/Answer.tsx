import { useRef, useState, useEffect } from "react";
import { CornerDownLeft } from "lucide-react";
import dictionary from "../../node_modules/dictionary-en/index.dic?raw";

const words = new Map<string, string>();
for (const line of dictionary.split(/\r?\n/)) {
  const word = line.split("/")[0];
  if (!line.includes("!") && /^[A-Za-z]{3,}$/.test(word))
    words.set(word.toLowerCase(), word);
}

const byLength = new Map<number, string[]>();
for (const key of words.keys()) {
  if (!byLength.has(key.length)) byLength.set(key.length, []);
  byLength.get(key.length)!.push(key);
}
const cache = new Map<string, string>();
// Bounded Damerau distance counts swapped neighbours as one typo.
function correct(original: string) {
  const key = original.toLowerCase();
  if (key.length < 4 || key.length > 24 || words.has(key)) return original;
  if (cache.has(key)) return cache.get(key) || original;
  const limit = key.length >= 10 ? 3 : key.length >= 6 ? 2 : 1;
  const width = key.length + limit + 1;
  const matrix = new Uint8Array(width * width);
  for (let i = 0; i < width; i++) matrix[i] = matrix[i * width] = i;
  let best = Infinity,
    choice = "";
  for (let size = key.length - limit; size <= key.length + limit; size++) {
    candidates: for (const candidate of byLength.get(size) ?? []) {
      if (
        candidate[0] !== key[0] &&
        candidate[1] !== key[0] &&
        candidate[0] !== key[1] &&
        candidate.slice(-2) !== key.slice(-2)
      )
        continue;
      for (let i = 1; i <= key.length; i++) {
        let min = 99;
        for (let j = 1; j <= size; j++) {
          const at = i * width + j;
          let d = Math.min(
            matrix[at - 1] + 1,
            matrix[at - width] + 1,
            matrix[at - width - 1] + Number(key[i - 1] !== candidate[j - 1]),
          );
          if (
            i > 1 &&
            j > 1 &&
            key[i - 1] === candidate[j - 2] &&
            key[i - 2] === candidate[j - 1]
          )
            d = Math.min(d, matrix[at - 2 * width - 2] + 1);
          matrix[at] = d;
          min = Math.min(min, d);
        }
        if (min > limit) continue candidates;
      }
      const distance = matrix[key.length * width + size];
      if (distance > limit) continue;
      const rank =
        distance * 10 +
        Math.abs(size - key.length) +
        Number(key[0] !== candidate[0]) * 2 +
        Number(key.at(-1) !== candidate.at(-1));
      if (rank < best) {
        choice = candidate;
        best = rank;
      }
    }
  }
  const result = words.get(choice) || "";
  if (cache.size > 512) cache.clear();
  cache.set(key, result);
  return result || original;
}
export default function Answer({
  submit,
  party = false,
  ring = false,
  disabled = false,
}: {
  submit: (value: string) => Promise<void>;
  party?: boolean;
  ring?: boolean;
  disabled?: boolean;
}) {
  const [hint, suggest] = useState(""),
    [live, preview] = useState(""),
    [typed, type] = useState(""),
    [pending, wait] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      const value = typed.trim();
      const option = value.replace(/[\p{L}]+/gu, correct);
      preview(option === value ? "" : option);
    }, 200);
    return () => clearTimeout(timer);
  }, [typed]);
  function dismiss() {
    suggest("");
    preview("");
    field.current?.focus();
  }
  async function lock(value: string) {
    if (disabled || pending) return;
    wait(true);

    try {
      await submit(value);
    } finally {
      wait(false);
    }
  }
  function check() {
    const value = field.current!.value.trim();
    if (!value) return;
    if (hint) return lock(hint);
    const option = value.replace(/[\p{L}]+/gu, correct);
    if (option !== value) {
      suggest(option);
      field.current?.focus();
      return;
    }
    lock(value);
  }
  return (
    <div className="entry">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <input
          name="answer"
          aria-label="Your answer"
          autoFocus
          ref={field}
          spellCheck={false}
          autoCorrect="off"
          autoComplete="off"
          placeholder="Type your answer…"
          maxLength={160}
          required
          readOnly={pending}
          onChange={(e) => {
            type(e.currentTarget.value);
            suggest("");
            preview("");
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape" && (hint || live)) {
              e.stopPropagation();
              dismiss();
              return;
            }
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (e.repeat) return;
            const value = e.currentTarget.value.trim();
            if (e.ctrlKey && !value && !ring) lock("");
            else if (e.shiftKey && value) lock(value);
            else check();
          }}
        />
        <button
          disabled={pending || disabled}
          aria-label={party ? "Lock answer" : "Submit answer"}
        >
          <CornerDownLeft />
        </button>
      </form>
      {live && !hint && (
        <div className="live" role="status">
          <button
            type="button"
            onClick={() => {
              suggest(live);
              field.current?.focus();
            }}
          >
            Did you mean <strong>{live}</strong>? <kbd>Enter</kbd> Review
          </button>
        </div>
      )}
      {hint ? (
        <div className="spell" role="status">
          <button disabled={pending} onClick={() => lock(hint)}>
            Did you mean <strong>{hint}</strong>? <kbd>Enter</kbd>
          </button>
          <button
            disabled={pending}
            onClick={() => lock(field.current!.value.trim())}
          >
            Keep original <kbd>Shift + Enter</kbd>
          </button>
          <button
            onClick={() => {
              dismiss();
            }}
          >
            Edit <kbd>Esc</kbd>
          </button>
        </div>
      ) : (
        <div className="answerKeys">
          <span>
            {live ? (
              <>
                <kbd>Shift + Enter</kbd> Keep original
              </>
            ) : (
              <>
                <kbd>Enter</kbd> Submit
              </>
            )}
          </span>
          {!ring && (
            <button disabled={pending || disabled} onClick={() => lock("")}>
              {party ? "Skip · lose a heart" : "Skip question"}
              {!typed && <kbd>Ctrl + Enter</kbd>}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function useKeyboard(page: string, back: () => void) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      const el = document.activeElement as HTMLElement;
      const editing = el.matches(
        "input,textarea,select,[contenteditable=true]",
      );
      if (e.key === "Enter" && e.repeat && !el.matches("textarea")) {
        e.preventDefault();
        return;
      }
      if (e.key === "Escape") {
        if (document.querySelector(".entry")) return;
        if (document.querySelector(".party")) {
          const btn = document.querySelector<HTMLButtonElement>(
            ".party header button",
          );
          if (btn) btn.click();
        } else back();
        return;
      }
      if (editing) return;
      const items = Array.from(
        document.querySelectorAll<HTMLElement>(
          "button:not(:disabled),summary,input,textarea,select,a[href]",
        ),
      ).filter((x) => x.getClientRects().length);
      const arrow = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].indexOf(
        e.key,
      );
      if (arrow !== -1 && items.length) {
        e.preventDefault();
        const i = items.indexOf(el);
        const next =
          i === -1
            ? items.indexOf(document.querySelector(".primary")!)
            : i + (arrow < 2 ? 1 : -1);
        items[(next + items.length) % items.length]?.focus();
        return;
      }
      if (e.key === "Enter" && el === document.body) {
        const target = document.querySelector<HTMLButtonElement>(
          "main .primary:not(:disabled)",
        );
        if (target) {
          e.preventDefault();
          target.click();
        }
      }
      if (page === "Daily" && e.key.toLowerCase() === "p")
        document.querySelector<HTMLButtonElement>(".party-launch")?.click();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page, back]);
}
