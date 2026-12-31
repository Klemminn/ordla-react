import type { GameState } from "../game/state";
import { LENGTHS, type WordLength } from "../game/types";
import { Countdown } from "./Countdown";
import { ShareIcon } from "./icons";

type Props = {
  state: GameState;
  length: WordLength;
  onShare: () => void;
  onSelect: (length: WordLength) => void;
};

export const Result = ({ state, length, onShare, onSelect }: Props) => {
  const { correctGuess, solution } = state[length];
  const next = LENGTHS.find((l) => !state[l].isFinished);
  const tries = correctGuess === 1 ? "í fyrstu tilraun" : `í ${correctGuess} tilraunum`;
  return (
    <section className="result" aria-live="polite">
      <h2>{correctGuess > 0 ? `Leyst ${tries}` : <>Orðið var <em>{solution}</em></>}</h2>
      <p>
        <a href={`https://malid.is/leit/${encodeURIComponent(solution)}`} target="_blank" rel="noreferrer">
          Fletta upp „{solution}“ á málið.is
        </a>
      </p>
      <div className="actions">
        <button className={`button ${next ? "" : "primary"}`} onClick={onShare}>
          <ShareIcon /> Deila
        </button>
        {next && (
          <button className="button primary" onClick={() => onSelect(next)}>
            Spila {next} stafa orðið
          </button>
        )}
      </div>
      {!next && <Countdown />}
    </section>
  );
};
