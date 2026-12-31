import { useEffect, useRef } from "react";
import type { LetterState } from "../game/types";
import { BackspaceIcon } from "./icons";

const ROWS = ["áéíóúýö⌫", "ertyuiopð", "asdfghjklæ", "xvbnmþ⏎"];
const LETTERS = new Set(ROWS.join("").replace(/[⌫⏎]/g, ""));
const ACCENTED: Record<string, string> = { a: "á", e: "é", i: "í", o: "ó", u: "ú", y: "ý" };

type Actions = { onLetter: (letter: string) => void; onErase: () => void; onSubmit: () => void };

/** Physical keyboards, including the separate accent key on Icelandic layouts. */
export const usePhysicalKeyboard = (actions: Actions, enabled: boolean) => {
  const latest = useRef(actions);
  latest.current = actions;
  useEffect(() => {
    if (!enabled) return;
    let accent = false;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Shift") return;
      if (event.key === "Dead") {
        accent = true;
        return;
      }
      const pending = accent;
      accent = false;
      if (event.key === "Backspace") return latest.current.onErase();
      if (event.key === "Enter") {
        // Enter on a focused button or link belongs to that button.
        if ((event.target as Element).closest?.("button, a")) return;
        return latest.current.onSubmit();
      }
      const key = event.key.toLowerCase();
      const letter = pending ? ACCENTED[key] ?? key : key;
      if (!LETTERS.has(letter)) return;
      // Leave a clicked tab or icon, so that Enter submits the word being typed.
      (document.activeElement as HTMLElement | null)?.blur();
      latest.current.onLetter(letter);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
};

const KEY_DESCRIPTION: Record<LetterState, string> = {
  correct: "á réttum stað",
  wrongPlace: "á röngum stað",
  incorrect: "ekki í orðinu",
};

type Props = Actions & { states: Record<string, LetterState> };

export const Keyboard = ({ states, onLetter, onErase, onSubmit }: Props) => (
  <div
    className="keyboard"
    // Keeps focus where it was, so Enter on a real keyboard still submits.
    onMouseDown={(e) => e.preventDefault()}
  >
    {ROWS.map((row) => (
      <div className="key-row" key={row}>
        {[...row].map((key) =>
          key === "⌫" ? (
            <button key={key} className="key wide" aria-label="Eyða staf" onClick={onErase}>
              <BackspaceIcon />
            </button>
          ) : key === "⏎" ? (
            <button key={key} className="key enter" onClick={onSubmit}>
              Giska
            </button>
          ) : (
            <button
              key={key}
              className={`key ${states[key] ?? ""}`}
              aria-label={states[key] ? `${key}, ${KEY_DESCRIPTION[states[key]]}` : key}
              onClick={() => onLetter(key)}
            >
              {key}
            </button>
          )
        )}
      </div>
    ))}
  </div>
);
