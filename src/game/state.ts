import { solutionFor } from "./words";
import { LENGTHS, MAX_GUESSES, type WordLength } from "./types";

export type Statistics = {
  currentStreak: number;
  maxStreak: number;
  gamesPlayed: number;
  gamesWon: number;
  numberOfGuesses: Record<"1" | "2" | "3" | "4" | "5" | "6" | "failed", number>;
};

export type Round = {
  isFinished: boolean;
  /** 1–6 when won, otherwise -1. */
  correctGuess: number;
  /** Always six entries; unused rows are "". */
  guesses: string[];
  solution: string;
  statistics: Statistics;
};

export type GameState = { wordLength: WordLength; daysFromLaunch: number } & Record<WordLength, Round>;

const emptyStatistics = (): Statistics => ({
  currentStreak: 0,
  maxStreak: 0,
  gamesPlayed: 0,
  gamesWon: 0,
  numberOfGuesses: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, failed: 0 },
});

const newRound = (day: number, length: WordLength, statistics = emptyStatistics()): Round => ({
  isFinished: false,
  correctGuess: -1,
  guesses: Array(MAX_GUESSES).fill(""),
  solution: solutionFor(day, length),
  statistics,
});

const count = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

const readStatistics = (saved: any): Statistics => {
  const stats = emptyStatistics();
  for (const key of ["currentStreak", "maxStreak", "gamesPlayed", "gamesWon"] as const) {
    stats[key] = count(saved?.[key]);
  }
  for (const key of Object.keys(stats.numberOfGuesses) as (keyof Statistics["numberOfGuesses"])[]) {
    stats.numberOfGuesses[key] = count(saved?.numberOfGuesses?.[key]);
  }
  return stats;
};

const isPlayable = (round: any, length: WordLength) =>
  typeof round?.solution === "string" &&
  round.solution.length === length &&
  Array.isArray(round.guesses) &&
  round.guesses.length === MAX_GUESSES &&
  round.guesses.every((g: unknown) => typeof g === "string" && (g === "" || g.length === length));

/**
 * Builds today's state from whatever is saved. Statistics always survive. Guesses
 * survive only if they are from today, and keep the solution they were made against.
 */
export const restore = (saved: any, day: number): GameState => {
  const state = {
    wordLength: LENGTHS.includes(saved?.wordLength) ? saved.wordLength : 5,
    daysFromLaunch: day,
  } as GameState;
  for (const length of LENGTHS) {
    const round = saved?.[length];
    const statistics = readStatistics(round?.statistics);
    state[length] =
      saved?.daysFromLaunch === day && isPlayable(round, length)
        ? {
            isFinished: !!round.isFinished,
            correctGuess: typeof round.correctGuess === "number" ? round.correctGuess : -1,
            guesses: round.guesses,
            solution: round.solution,
            statistics,
          }
        : newRound(day, length, statistics);
  }
  return state;
};

export const usedGuesses = (round: Round) => round.guesses.filter(Boolean);

/** Adds an already validated guess and, if it ends the round, updates the statistics. */
export const applyGuess = (round: Round, guess: string): Round => {
  if (round.isFinished) return round;
  const row = round.guesses.indexOf("");
  const guesses = round.guesses.map((g, i) => (i === row ? guess : g));
  const won = guess === round.solution;
  if (!won && row < MAX_GUESSES - 1) return { ...round, guesses };

  const { statistics: s } = round;
  const streak = won ? s.currentStreak + 1 : 0;
  const bucket = (won ? String(row + 1) : "failed") as keyof Statistics["numberOfGuesses"];
  return {
    ...round,
    guesses,
    isFinished: true,
    correctGuess: won ? row + 1 : -1,
    statistics: {
      currentStreak: streak,
      maxStreak: Math.max(s.maxStreak, streak),
      gamesPlayed: s.gamesPlayed + 1,
      gamesWon: s.gamesWon + (won ? 1 : 0),
      numberOfGuesses: { ...s.numberOfGuesses, [bucket]: s.numberOfGuesses[bucket] + 1 },
    },
  };
};
