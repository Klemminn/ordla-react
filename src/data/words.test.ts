import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { dayOfDate, isoDate } from "../game/day";
import { LENGTHS } from "../game/types";
import { decodeWords, solutionFor } from "../game/words";
import legacy from "./legacy.json";
import schedule from "./schedule.json";
import themes from "./themes.json";

const read = (file: string) => readFileSync(file, "utf8");
const lines = (file: string) => read(file).split(/\s+/).filter(Boolean);
const rejected = lines("words/rejected.txt");
const themed = Object.entries(themes).flatMap(([date, day]) =>
  Object.entries(day).map(([length, word]) => ({ date, length: Number(length), word }))
);

test("front-coded words decode", () => {
  expect([...decodeWords("0abata3i1ður4a")]).toEqual(["abata", "abai", "aður", "aðura"]);
});

describe.each(LENGTHS)("%i letters", (length) => {
  const words = schedule[length];
  const allowed = decodeWords(read(`src/data/allowed/${length}.txt`));
  const today = themed.filter((t) => t.length === length).map((t) => t.word);
  const all = [...words, ...today];

  test("every solution can be guessed and typed", () => {
    expect(all.filter((w) => w.length !== length)).toEqual([]);
    expect(all.filter((w) => !allowed.has(w))).toEqual([]);
    expect(all.filter((w) => !/^[aábdðeéfghiíjklmnoóprstuúvxyýþæö]+$/.test(w))).toEqual([]);
    expect(legacy[length].filter((w) => !allowed.has(w))).toEqual([]);
  });
  test("no word appears twice", () => {
    expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([]);
  });
  test("rejected words are out", () => {
    expect(all.filter((w) => rejected.includes(w))).toEqual([]);
  });
  test("everything comes from the curated lists", () => {
    const curated = new Set([...lines(`words/${length}.txt`), ...lines(`words/${length}-used-2022-2026.txt`)]);
    expect(words.filter((w) => !curated.has(w))).toEqual([]);
  });
  test("two years pass without a repeat, and without old words", () => {
    const first = dayOfDate(schedule.firstDate);
    const days = Array.from({ length: 730 }, (_, i) => solutionFor(first + i, length));
    expect(new Set(days).size).toBe(730);
    expect(days.filter((w) => legacy[length].includes(w) && !today.includes(w))).toEqual([]);
  });
  test("the 2022 rotation runs until the new list starts", () => {
    const before = dayOfDate(schedule.firstDate) - 1;
    expect(legacy[length]).toContain(solutionFor(before, length));
    expect([words[0], ...today]).toContain(solutionFor(before + 1, length));
  });
});

test("special days get their word", () => {
  for (const { date, length, word } of themed) {
    expect(isoDate(dayOfDate(date))).toBe(date);
    expect(solutionFor(dayOfDate(date), length as 5)).toBe(word);
  }
});
