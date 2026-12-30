import { useRef, useState, useEffect } from "react";
import { CornerDownLeft } from "lucide-react";
import { yearFact } from "../../packages/question-engine/suggest";
import { normalize } from "../../packages/question-engine/index";

export default function Answer({
  submit,
  lookup,
  category,
  party = false,
  ring = false,
  disabled = false,
}: {
  submit: (value: string) => Promise<void>;
  lookup: (value: string) => string[] | Promise<string[]>;
  category?: string;
  party?: boolean;
  ring?: boolean;
  disabled?: boolean;
}) {
  const [typed, type] = useState(""),
    [options, setOptions] = useState<string[]>([]),
    [selected, select] = useState(0),
    [pending, wait] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const revision = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const live = options[selected];
  function clear() {
    revision.current++;
    window.clearTimeout(timer.current);
    setOptions([]);
    select(0);
  }
  useEffect(
    () => () => {
      revision.current++;
      window.clearTimeout(timer.current);
    },
    [],
  );
  function update(value: string) {
    type(value);
    clear();
    if (normalize(value).length < 3) return;
    const current = revision.current;
    if (!party) {
      const local = lookup(value);
      if (Array.isArray(local)) setOptions(local);
      return;
    }
    timer.current = window.setTimeout(async () => {
      try {
        const matches = await lookup(value);
        if (revision.current === current) setOptions(matches);
      } catch {
        /* A hint is optional. The answer can still be submitted. */
      }
    }, 100);
  }
  async function lock(value: string) {
    if (disabled || pending) return;
    clear();
    wait(true);
    try {
      await submit(value);
    } finally {
      wait(false);
    }
  }
  function check() {
    const raw = field.current!.value.trim();
    if (raw) void lock(live || raw);
  }
  function cycle(step: number) {
    select((i) => (i + step + options.length) % options.length);
    field.current?.focus();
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
          placeholder="Type 3 letters or digits for hints…"
          maxLength={160}
          required
          readOnly={pending}
          onChange={(e) => update(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape") {
              e.stopPropagation();
              clear();
              return;
            }
            if (live && ["ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault();
              cycle(e.key === "ArrowDown" ? 1 : -1);
              return;
            }
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (e.repeat) return;
            const value = e.currentTarget.value.trim();
            if (e.ctrlKey && !value && !ring) void lock("");
            else if (e.shiftKey && value) void lock(value);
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
      {live && (
        <div className="live" role="status">
          {category === "Calendar" && yearFact(typed) && (
            <span>{yearFact(typed)} </span>
          )}
          <button type="button" onClick={check}>
            Did you mean <strong>{live}</strong>? <kbd>Enter</kbd>
          </button>
          {options.length > 1 && (
            <button
              type="button"
              aria-label="Next suggestion"
              onClick={() => cycle(1)}
            >
              ↑ ↓ {selected + 1} / {options.length}
            </button>
          )}
        </div>
      )}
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
            Skip question {!typed && <kbd>Ctrl + Enter</kbd>}
          </button>
        )}
      </div>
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
