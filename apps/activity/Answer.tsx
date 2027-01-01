import { useRef, useState, useEffect } from "react";
import { CornerDownLeft } from "lucide-react";
import { normalize } from "../../packages/question-engine/index";

export default function Answer({
  submit,
  lookup,
  party = false,
  disabled = false,
}: {
  submit: (value: string) => Promise<void | false>;
  lookup: (value: string) => string[] | Promise<string[]>;
  party?: boolean;
  disabled?: boolean;
}) {
  const [options, setOptions] = useState<string[]>([]),
    [selected, select] = useState(0),
    [retry, setRetry] = useState(false),
    [pending, wait] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const revision = useRef(0);
  const live = options[selected];
  function clear() {
    revision.current++;
    setOptions([]);
    select(0);
  }
  useEffect(
    () => () => {
      revision.current++;
    },
    [],
  );
  async function lock(value: string, offer = true) {
    if (disabled || pending) return;
    clear();
    wait(true);
    try {
      if ((await submit(value)) === false) {
        const current = revision.current;
        let matches: string[] = [];
        if (offer && normalize(value).length >= 3) {
          try {
            matches = await lookup(value);
          } catch {
            /* Keep retries available offline. */
          }
        }
        if (current !== revision.current) return;
        setOptions(matches);
        setRetry(!matches.length);
        field.current?.select();
      }
    } finally {
      wait(false);
    }
  }
  function check() {
    const raw = field.current!.value.trim();
    if (raw) void lock(live || raw, !live);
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
          placeholder="Type your answer and press Enter…"
          maxLength={160}
          required
          readOnly={pending}
          onChange={() => {
            setRetry(false);
            clear();
          }}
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
            if (e.shiftKey && value) void lock(value, false);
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
              <kbd>Shift + Enter</kbd> Submit original
            </>
          ) : (
            <>
              <kbd>Enter</kbd> Submit
            </>
          )}
        </span>
        {retry && <span role="status">Try again · Clock still running</span>}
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
