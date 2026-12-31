import type { CSSProperties } from "react";
import { scoreGuess } from "../game/score";
import type { Round } from "../game/state";
import type { LetterState } from "../game/types";
import { FLIP_STAGGER_MS, revealTime } from "./useGame";

const DESCRIPTION: Record<LetterState, string> = {
  correct: "réttur",
  wrongPlace: "á röngum stað",
  incorrect: "ekki í orðinu",
};

type TileProps = { letter?: string; state?: LetterState; delay?: number };

export const Tile = ({ letter = "", state, delay }: TileProps) => (
  <div
    className={`tile ${state ?? (letter ? "typed" : "")} ${delay === undefined ? "" : "flip"}`}
    style={{ "--delay": `${delay ?? 0}ms` } as CSSProperties}
    role="img"
    aria-label={letter ? `${letter}${state ? `, ${DESCRIPTION[state]}` : ""}` : "tómur reitur"}
  >
    {letter}
  </div>
);

type BoardProps = { round: Round; draft: string; shake: number; revealing: number; celebrating: boolean };

export const Board = ({ round, draft, shake, revealing, celebrating }: BoardProps) => {
  const { guesses, solution } = round;
  const current = guesses.indexOf("");
  return (
    <div
      className="board"
      style={{ "--letters": solution.length, "--reveal": `${revealTime(solution.length)}ms` } as CSSProperties}
    >
      {guesses.map((guess, row) => {
        const isCurrent = row === current && !round.isFinished;
        const states = guess ? scoreGuess(guess, solution) : [];
        const won = celebrating && guess === solution;
        return (
          <div
            // A new key restarts the shake animation each time.
            key={isCurrent ? `${row}-${shake}` : row}
            className={`row ${isCurrent && shake ? "shake" : ""} ${won ? "won" : ""}`}
            role="group"
            aria-label={`Tilraun ${row + 1}`}
          >
            {[...solution].map((_, i) => (
              <Tile
                key={i}
                letter={guess ? guess[i] : isCurrent ? draft[i] : undefined}
                state={states[i]}
                delay={revealing === row ? i * FLIP_STAGGER_MS : undefined}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};
