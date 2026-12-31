import { useEffect, useState } from "react";
import { keyStates } from "../game/score";
import { shareText, SITE } from "../game/share";
import { usedGuesses, type Round } from "../game/state";
import { loadSettings, saveSettings, type Settings } from "../game/storage";
import { LENGTHS } from "../game/types";
import { Board } from "./Board";
import { HelpDialog, SettingsDialog, StatisticsDialog } from "./Dialogs";
import { HelpIcon, SettingsIcon, StatsIcon } from "./icons";
import { Keyboard, usePhysicalKeyboard } from "./Keyboard";
import { Result } from "./Result";
import { useGame } from "./useGame";

const roundStatus = (round: Round, hideLast: boolean) => {
  const used = usedGuesses(round).length - (hideLast ? 1 : 0);
  if (round.isFinished && !hideLast) {
    return round.correctGuess > 0
      ? { tone: "won", text: `Leyst í ${round.correctGuess}` }
      : { tone: "lost", text: "Tókst ekki" };
  }
  return { tone: "", text: used ? `${used} af 6` : "Óleyst" };
};

export const App = () => {
  const [settings, setSettings] = useState(loadSettings);
  const game = useGame(settings.isHardMode);
  const { state, round, length, revealing, celebrating } = game;

  const [dialog, setDialog] = useState<"help" | "settings" | "stats" | null>(null);
  const close = () => setDialog(null);

  usePhysicalKeyboard({ onLetter: game.type, onErase: game.erase, onSubmit: game.submit }, dialog === null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.isDarkTheme ? "dark" : "light";
    root.dataset.colors = settings.isHighContrast ? "contrast" : "classic";
  }, [settings]);

  const changeSettings = (change: Partial<Settings>) => {
    const next = { ...settings, ...change };
    setSettings(next);
    saveSettings(next);
  };

  const share = async () => {
    const text = shareText(state, length, settings.isHighContrast);
    const data = { text: `${text}\n`, url: SITE };
    try {
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.(data)) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(`${text}\n\n${SITE}`);
        game.notify("Afritað, tilbúið til að líma");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") game.notify("Ekki tókst að deila");
    }
  };

  const visibleGuesses = usedGuesses(round).filter((_, row) => row !== revealing);

  return (
    <div className="app">
      <header className="top">
        <button className="icon-button" aria-label="Leiðbeiningar" onClick={() => setDialog("help")}><HelpIcon /></button>
        <h1 aria-label="Orðla">or<span>ð</span>la</h1>
        <div>
          <button className="icon-button" aria-label="Tölfræði" onClick={() => setDialog("stats")}><StatsIcon /></button>
          <button className="icon-button" aria-label="Stillingar" onClick={() => setDialog("settings")}><SettingsIcon /></button>
        </div>
      </header>

      <nav className="lengths" aria-label="Lengd orðs">
        {LENGTHS.map((l) => {
          const status = roundStatus(state[l], l === length && revealing > -1);
          return (
            <button key={l} className={status.tone} aria-current={l === length} onClick={() => game.selectLength(l)}>
              <strong>{l} stafir</strong>
              <small>{status.text}</small>
            </button>
          );
        })}
      </nav>

      <main>
        <Board key={`${state.daysFromLaunch}-${length}`} round={round} draft={game.draft} shake={game.shake} revealing={revealing} celebrating={celebrating && revealing === -1} />
        <div className="notice" role="status">
          {game.notice && <p key={game.notice.id}>{game.notice.text}</p>}
        </div>
      </main>

      {round.isFinished && !celebrating ? (
        <Result state={state} length={length} onShare={share} onSelect={game.selectLength} />
      ) : (
        <Keyboard states={keyStates(visibleGuesses, round.solution)} onLetter={game.type} onErase={game.erase} onSubmit={game.submit} />
      )}

      {dialog === "help" && <HelpDialog onClose={close} />}
      {dialog === "settings" && <SettingsDialog settings={settings} onChange={changeSettings} onClose={close} />}
      {dialog === "stats" && <StatisticsDialog round={round} length={length} onClose={close} />}
    </div>
  );
};
