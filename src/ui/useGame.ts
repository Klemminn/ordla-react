import { useCallback, useEffect, useRef, useState } from "react";
import { dayNumber, dayStart } from "../game/day";
import { hardModeViolation } from "../game/score";
import { applyGuess, usedGuesses, type GameState } from "../game/state";
import { loadGame, saveGame } from "../game/storage";
import { loadAllowedWords } from "../game/words";
import type { WordLength } from "../game/types";

export const FLIP_MS = 480;
export const FLIP_STAGGER_MS = 200;
export const revealTime = (length: number) => FLIP_STAGGER_MS * (length - 1) + FLIP_MS;

const PRAISE = ["Snillingur!", "Framúrskarandi!", "Frábært!", "Vel gert!", "Engin pressa!", "Hjúkket!"];

export type Notice = { id: number; text: string };

export const useGame = (isHardMode: boolean) => {
  const [state, setState] = useState<GameState>(() => loadGame(dayNumber()));
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [shake, setShake] = useState(0);
  /** Row being flipped right now, or -1. */
  const [revealing, setRevealing] = useState(-1);
  /** True while the last row of a round is shown off, before the result takes over. */
  const [celebrating, setCelebrating] = useState(false);
  const timers = useRef<number[]>([]);
  const checking = useRef(false);

  const length = state.wordLength;
  const round = state[length];

  const later = (callback: () => void, ms: number) => timers.current.push(window.setTimeout(callback, ms));
  const settle = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRevealing(-1);
    setCelebrating(false);
    setNotice(null);
    setDraft("");
  }, []);

  const notify = useCallback((text: string) => setNotice({ id: Date.now(), text }), []);

  useEffect(() => saveGame(state), [state]);
  useEffect(() => void loadAllowedWords(length).catch(() => {}), [length]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  // Move on to the new words at midnight, also in a tab that was left open or asleep.
  useEffect(() => {
    const check = () => {
      if (dayNumber() !== state.daysFromLaunch) {
        settle();
        setState(loadGame(dayNumber()));
      }
    };
    const wait = Math.max(0, dayStart(state.daysFromLaunch + 1) - Date.now());
    const timer = setTimeout(check, wait + 50);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [state.daysFromLaunch, settle]);

  // Two open tabs would otherwise overwrite each other's guesses.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === "gameState" && event.newValue) {
        setState((current) => ({ ...loadGame(dayNumber()), wordLength: current.wordLength }));
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const selectLength = (next: WordLength) => {
    if (next === length) return;
    settle();
    setState((current) => ({ ...current, wordLength: next }));
  };

  const refuse = (text: string) => {
    notify(text);
    setShake((n) => n + 1);
  };

  const canType = !round.isFinished && revealing === -1;

  const type = (letter: string) => {
    if (canType) setDraft((d) => (d.length < length ? d + letter : d));
  };
  const erase = () => {
    if (canType) setDraft((d) => d.slice(0, -1));
  };

  const submit = async () => {
    if (!canType || checking.current) return;
    if (draft.length < length) return refuse("Ekki nógu margir stafir");

    const guesses = usedGuesses(round);
    const violation = isHardMode ? hardModeViolation(draft, guesses.at(-1), round.solution) : null;
    if (violation) {
      const letter = violation.letter.toUpperCase();
      return refuse(
        violation.kind === "moved"
          ? `${letter} á að vera í reit ${violation.position}`
          : `Þú verður að nota ${letter}`
      );
    }

    checking.current = true;
    try {
      const allowed = await loadAllowedWords(length);
      if (!allowed.has(draft) && draft !== round.solution) {
        return refuse(`${draft.toUpperCase()} er ekki í orðaforðanum`);
      }
    } catch {
      return refuse("Náði ekki í orðalistann. Athugaðu nettenginguna og reyndu aftur.");
    } finally {
      checking.current = false;
    }

    const next = applyGuess(round, draft);
    setState((current) => ({ ...current, [length]: next }));
    setDraft("");
    setNotice(null);
    setRevealing(guesses.length);
    setCelebrating(next.isFinished);
    later(() => {
      setRevealing(-1);
      if (!next.isFinished) return;
      if (next.correctGuess > 0) notify(PRAISE[next.correctGuess - 1]);
      later(() => setCelebrating(false), next.correctGuess > 0 ? 1500 : 700);
    }, revealTime(length));
  };

  return { state, round, length, draft, notice, shake, revealing, celebrating, notify, selectLength, type, erase, submit };
};
