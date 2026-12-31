import { restore, type GameState } from "./state";

// Same keys and shape as the 2022 version, so nobody loses their statistics,
// and going back to that version would work too.
const GAME_KEY = "gameState";
const SETTINGS_KEY = "settingsState";

const read = (key: string): any => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked: the game still works, it just is not remembered.
  }
};

export const loadGame = (day: number): GameState => restore(read(GAME_KEY), day);
export const saveGame = (state: GameState) => write(GAME_KEY, state);

export type Settings = { isDarkTheme: boolean; isHardMode: boolean; isHighContrast: boolean };

export const loadSettings = (): Settings => {
  const saved = read(SETTINGS_KEY);
  return {
    isDarkTheme: saved?.isDarkTheme ?? matchMedia("(prefers-color-scheme: dark)").matches,
    isHardMode: saved?.isHardMode ?? false,
    isHighContrast: saved?.isHighContrast ?? false,
  };
};
export const saveSettings = (settings: Settings) => write(SETTINGS_KEY, settings);
