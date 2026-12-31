import { describe, expect, test } from "vitest";
import { dayNumber, dayOfDate, isoDate } from "./day";
import { percentage } from "./percentage";
import { shareText } from "./share";
import { applyGuess, restore } from "./state";
import { solutionFor } from "./words";

const DAY = dayOfDate("2027-03-01");
const statistics = {
  currentStreak: 12, maxStreak: 40, gamesPlayed: 900, gamesWon: 880,
  numberOfGuesses: { 1: 1, 2: 50, 3: 300, 4: 350, 5: 129, 6: 50, failed: 20 },
};
/** Exactly what the 2022 version leaves in localStorage. */
const saved = (day: number) => ({
  wordLength: 6, daysFromLaunch: day,
  5: { isFinished: true, correctGuess: 2, guesses: ["skata", "sækja", "", "", "", ""], solution: "sækja", statistics },
  6: { isFinished: false, correctGuess: -1, guesses: ["hungur", "", "", "", "", ""], solution: "næring", statistics },
  7: { isFinished: false, correctGuess: -1, guesses: ["", "", "", "", "", ""], solution: "ránsféð", statistics },
});

describe("days", () => {
  test("turn over at midnight in Iceland", () => {
    expect(dayNumber(Date.parse("2027-03-01T23:59:59Z"))).toBe(DAY);
    expect(dayNumber(Date.parse("2027-03-02T00:00:00Z"))).toBe(DAY + 1);
    expect(isoDate(DAY)).toBe("2027-03-01");
  });
  test("match the numbering of the 2022 version", () => {
    expect(dayNumber(Date.parse("2026-12-31T12:00:00Z"))).toBe(1785);
    expect(solutionFor(1785, 5)).toBe("sækja");
    expect(solutionFor(1785, 6)).toBe("næring");
    expect(solutionFor(1785, 7)).toBe("ránsféð");
  });
});

describe("restore", () => {
  test("keeps statistics and starts over on a new day", () => {
    const state = restore(saved(DAY - 1), DAY);
    expect(state.wordLength).toBe(6);
    expect(state[5].statistics).toEqual(statistics);
    expect(state[5].isFinished).toBe(false);
    expect(state[5].guesses).toEqual(["", "", "", "", "", ""]);
    expect(state[5].solution).toBe(solutionFor(DAY, 5));
  });
  test("keeps the day's game and its word, even if the list has changed since", () => {
    const state = restore(saved(DAY), DAY);
    expect(state[5]).toMatchObject({ isFinished: true, correctGuess: 2, solution: "sækja" });
    expect(state[6].guesses[0]).toBe("hungur");
  });
  test.each([null, {}, "x", { 5: null, wordLength: 9 }, { daysFromLaunch: DAY, 5: { guesses: ["ab"], solution: "lundi" } }])(
    "survives broken data: %j",
    (broken) => {
      const state = restore(broken, DAY);
      expect(state.wordLength).toBe(5);
      expect(state[5].guesses).toHaveLength(6);
      expect(state[5].statistics.gamesPlayed).toBe(0);
    }
  );
});

describe("applyGuess", () => {
  const round = () => ({ ...restore({ 5: { statistics } }, DAY)[5], solution: "lundi" });

  test("a win counts and extends the streak", () => {
    const next = applyGuess(applyGuess(round(), "skata"), "lundi");
    expect(next).toMatchObject({ isFinished: true, correctGuess: 2 });
    expect(next.statistics).toMatchObject({ currentStreak: 13, maxStreak: 40, gamesPlayed: 901, gamesWon: 881 });
    expect(next.statistics.numberOfGuesses[2]).toBe(51);
  });
  test("six misses lose and reset the streak", () => {
    let next = round();
    for (let i = 0; i < 6; i++) next = applyGuess(next, "skata");
    expect(next).toMatchObject({ isFinished: true, correctGuess: -1 });
    expect(next.statistics).toMatchObject({ currentStreak: 0, maxStreak: 40, gamesPlayed: 901, gamesWon: 880 });
    expect(next.statistics.numberOfGuesses.failed).toBe(21);
  });
  test("nothing happens after the round is over", () => {
    const won = applyGuess(round(), "lundi");
    expect(applyGuess(won, "skata")).toBe(won);
  });
});

test("sharing keeps the familiar format", () => {
  const state = restore(null, DAY);
  state[5] = applyGuess(applyGuess({ ...state[5], solution: "lundi" }, "nunna"), "lundi");
  expect(shareText(state, 5)).toBe(`Orðla ${DAY + 1} 2/6\n\n⬛🟩🟩⬛⬛\n🟩🟩🟩🟩🟩`);
  expect(shareText(state, 5, true)).toContain("🟧");
});

test("percentages do not round up to a perfect record", () => {
  expect(percentage(199, 200)).toBe(99);
  expect(percentage(200, 200)).toBe(100);
  expect(percentage(1, 1000)).toBe(1);
  expect(percentage(0, 0)).toBe(0);
});
