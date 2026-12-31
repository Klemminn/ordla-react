import { percentage } from "../game/percentage";
import type { Round } from "../game/state";
import type { Settings } from "../game/storage";
import type { WordLength } from "../game/types";
import { Tile } from "./Board";
import { Dialog } from "./Dialog";

type Close = { onClose: () => void };

const Example = ({ word, at, state, children }: { word: string; at: number; state: "correct" | "wrongPlace" | "incorrect"; children: string }) => (
  <div className="example">
    <div className="row">
      {[...word].map((letter, i) => (
        <Tile key={i} letter={letter} state={i === at ? state : undefined} />
      ))}
    </div>
    <p>{children}</p>
  </div>
);

export const HelpDialog = ({ onClose }: Close) => (
  <Dialog title="Svona er spilað" onClose={onClose}>
    <p>Finndu orð dagsins í sex tilraunum. Orðin eru þrjú á dag: fimm, sex og sjö stafa. Ný orð koma á miðnætti.</p>
    <Example word="hestur" at={0} state="correct">H er í orðinu og á réttum stað.</Example>
    <Example word="lundi" at={2} state="wrongPlace">N er í orðinu en á öðrum stað.</Example>
    <Example word="jökull" at={1} state="incorrect">Ö er ekki í orðinu.</Example>
    <p>A og á eru hvor sinn stafurinn, eins og i og í. Lausnin er alltaf í grunnmynd, eins og í orðabók, en giska má á allar beygingarmyndir.</p>
    <p className="small">
      Orðaforðinn er valinn úr{" "}
      <a href="https://bin.arnastofnun.is" target="_blank" rel="noreferrer">Beygingarlýsingu íslensks nútímamáls</a>.{" "}
      Stofnun Árna Magnússonar í íslenskum fræðum. Höfundur og ritstjóri Kristín Bjarnadóttir.
    </p>
  </Dialog>
);

type SwitchProps = { label: string; description: string; checked: boolean; onChange: (value: boolean) => void };

const Switch = ({ label, description, checked, onChange }: SwitchProps) => (
  <label className="setting">
    <span>
      <strong>{label}</strong>
      <small>{description}</small>
    </span>
    <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </label>
);

type SettingsProps = Close & { settings: Settings; onChange: (change: Partial<Settings>) => void };

export const SettingsDialog = ({ settings, onChange, onClose }: SettingsProps) => (
  <Dialog title="Stillingar" onClose={onClose}>
    <Switch label="Erfiðari útgáfan" description="Nota þarf alla þekkta stafi í næstu tilraun" checked={settings.isHardMode} onChange={(isHardMode) => onChange({ isHardMode })} />
    <Switch label="Myrkrahamur" description="Ljóst á dökkum bakgrunni" checked={settings.isDarkTheme} onChange={(isDarkTheme) => onChange({ isDarkTheme })} />
    <Switch label="Skýrari litir" description="Appelsínugult og blátt í stað græns og guls" checked={settings.isHighContrast} onChange={(isHighContrast) => onChange({ isHighContrast })} />
  </Dialog>
);

type StatsProps = Close & { round: Round; length: WordLength };

export const StatisticsDialog = ({ round, length, onClose }: StatsProps) => {
  const { statistics: s, correctGuess } = round;
  const rows = ["1", "2", "3", "4", "5", "6"] as const;
  const max = Math.max(1, ...rows.map((r) => s.numberOfGuesses[r]));
  return (
    <Dialog title={`Tölfræði, ${length} stafir`} onClose={onClose}>
      <dl className="numbers">
        <div><dt>Leikir</dt><dd>{s.gamesPlayed}</dd></div>
        <div><dt>Unnir</dt><dd>{percentage(s.gamesWon, s.gamesPlayed)}%</dd></div>
        <div><dt>Sigrar í röð</dt><dd>{s.currentStreak}</dd></div>
        <div><dt>Lengsta röð</dt><dd>{s.maxStreak}</dd></div>
      </dl>
      <h3>Fjöldi tilrauna</h3>
      {s.gamesPlayed === 0 ? (
        <p>Hér sérðu hvernig gengur þegar þú hefur klárað fyrsta orðið.</p>
      ) : (
        <ol className="distribution">
          {rows.map((r) => (
            <li key={r} className={Number(r) === correctGuess ? "today" : ""}>
              <span>{r}</span>
              <div style={{ inlineSize: `${(s.numberOfGuesses[r] / max) * 100}%` }}>{s.numberOfGuesses[r]}</div>
            </li>
          ))}
        </ol>
      )}
    </Dialog>
  );
};
