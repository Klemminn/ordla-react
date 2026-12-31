import { scoreGuess } from "./score";
import { usedGuesses, type GameState } from "./state";
import { MAX_GUESSES, type WordLength } from "./types";

export const SITE = "https://ordla.is";

const resultOf = (state: GameState, length: WordLength) =>
  `${state[length].correctGuess > 0 ? state[length].correctGuess : "X"}/${MAX_GUESSES}`;

export const shareText = (state: GameState, length: WordLength, highContrast = false) => {
  const squares = {
    correct: highContrast ? "🟧" : "🟩",
    wrongPlace: highContrast ? "🟦" : "🟨",
    incorrect: "⬛",
  };
  const { solution } = state[length];
  const rows = usedGuesses(state[length]).map((guess) =>
    scoreGuess(guess, solution).map((s) => squares[s]).join("")
  );
  return `Orðla ${state.daysFromLaunch + 1} ${resultOf(state, length)}\n\n${rows.join("\n")}`;
};
