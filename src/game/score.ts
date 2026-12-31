import type { LetterState } from "./types";

/** Scores a guess. A repeated letter is only marked as often as it occurs in the solution. */
export const scoreGuess = (guess: string, solution: string): LetterState[] => {
  const unmatched = [...solution].filter((letter, i) => guess[i] !== letter);
  return [...guess].map((letter, i) => {
    if (letter === solution[i]) return "correct";
    const at = unmatched.indexOf(letter);
    if (at === -1) return "incorrect";
    unmatched.splice(at, 1);
    return "wrongPlace";
  });
};

const RANK: Record<LetterState, number> = { incorrect: 0, wrongPlace: 1, correct: 2 };

/** The best state each letter has reached so far, for colouring the keyboard. */
export const keyStates = (guesses: string[], solution: string) => {
  const states: Record<string, LetterState> = {};
  for (const guess of guesses) {
    scoreGuess(guess, solution).forEach((state, i) => {
      const known = states[guess[i]];
      if (!known || RANK[state] > RANK[known]) states[guess[i]] = state;
    });
  }
  return states;
};

export type HardModeViolation =
  | { kind: "moved"; letter: string; position: number }
  | { kind: "missing"; letter: string };

/** Hard mode: green letters stay put and yellow letters must be used again. */
export const hardModeViolation = (
  guess: string,
  previous: string | undefined,
  solution: string
): HardModeViolation | null => {
  if (!previous) return null;
  const states = scoreGuess(previous, solution);
  const moved = states.findIndex((s, i) => s === "correct" && guess[i] !== previous[i]);
  if (moved > -1) return { kind: "moved", letter: previous[moved], position: moved + 1 };

  const available = [...guess].filter((_, i) => states[i] !== "correct");
  for (let i = 0; i < states.length; i++) {
    if (states[i] !== "wrongPlace") continue;
    const at = available.indexOf(previous[i]);
    if (at === -1) return { kind: "missing", letter: previous[i] };
    available.splice(at, 1);
  }
  return null;
};
