import legacy from "../data/legacy.json";
import schedule from "../data/schedule.json";
import themes from "../data/themes.json";
import { dayOfDate, isoDate } from "./day";
import type { WordLength } from "./types";

const firstDay = dayOfDate(schedule.firstDate);

/**
 * The word for a given day. Before the new list starts, the 2022 rotation still
 * applies, so deploying early never changes a word people are already playing.
 */
export const solutionFor = (day: number, length: WordLength): string => {
  if (day < firstDay) {
    const words = legacy[length];
    return words[day % words.length];
  }
  const themed = (themes as Record<string, Partial<Record<WordLength, string>>>)[isoDate(day)];
  const words = schedule[length];
  return themed?.[length] ?? words[(day - firstDay) % words.length];
};

/**
 * Allowed guesses are stored sorted and front-coded: each word is a digit saying
 * how many letters it shares with the word before it, then the letters that differ.
 */
export const decodeWords = (encoded: string): Set<string> => {
  const words = new Set<string>();
  let word = "";
  for (const [, shared, rest] of encoded.matchAll(/(\d)(\D+)/g)) {
    word = word.slice(0, Number(shared)) + rest;
    words.add(word);
  }
  return words;
};

const sources: Record<WordLength, () => Promise<{ default: string }>> = {
  5: () => import("../data/allowed/5.txt?raw"),
  6: () => import("../data/allowed/6.txt?raw"),
  7: () => import("../data/allowed/7.txt?raw"),
};
const loaded: Partial<Record<WordLength, Promise<Set<string>>>> = {};

export const loadAllowedWords = (length: WordLength) =>
  (loaded[length] ??= sources[length]().then(
    (module) => decodeWords(module.default),
    (error) => {
      delete loaded[length]; // let the next guess try again
      throw error;
    }
  ));
