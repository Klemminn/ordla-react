import { describe, expect, test } from "vitest";
import { hardModeViolation, keyStates, scoreGuess } from "./score";

const short = (guess: string, solution: string) =>
  scoreGuess(guess, solution).map((s) => ({ correct: "G", wrongPlace: "y", incorrect: "." })[s]).join("");

describe("scoreGuess", () => {
  test.each([
    ["lundi", "lundi", "GGGGG"],
    ["skata", "lundi", "....."],
    ["árita", "tárið", "yyyy."],
    // One n in the solution: only one of the two is marked, and green wins.
    ["nunna", "lundi", ".GG.."],
    ["allar", "lampi", "yy..."],
    // Accented letters are letters of their own.
    ["sálin", "salur", "G.G.."],
  ])("%s against %s", (guess, solution, expected) => {
    expect(short(guess, solution)).toBe(expected);
  });

  test("never marks a letter more often than it occurs", () => {
    expect(short("nanna", "banna")).toBe(".GGGG");
    expect(short("annan", "nanna")).toBe("yyGyy");
  });
});

test("a key keeps the best state it has reached", () => {
  const states = keyStates(["nunna", "lundi"], "lundi");
  expect(states).toMatchObject({ n: "correct", a: "incorrect", l: "correct" });
  expect(keyStates(["ullar"], "lundi")).toMatchObject({ l: "wrongPlace", r: "incorrect" });
});

describe("hard mode", () => {
  test("anything goes on the first guess", () => {
    expect(hardModeViolation("skata", undefined, "lundi")).toBeNull();
  });
  test("green letters stay in place", () => {
    expect(hardModeViolation("skata", "lampi", "lundi")).toEqual({ kind: "moved", letter: "l", position: 1 });
  });
  test("yellow letters must be reused", () => {
    expect(hardModeViolation("skata", "nafta", "lundi")).toEqual({ kind: "missing", letter: "n" });
    expect(hardModeViolation("hanki", "nafta", "lundi")).toBeNull();
  });
  test("two yellow copies must both be reused", () => {
    // Against "nanna", "annar" gives a green n and yellow a, n, a.
    expect(hardModeViolation("linsa", "annar", "nanna")).toEqual({ kind: "missing", letter: "n" });
    expect(hardModeViolation("tunna", "annar", "nanna")).toEqual({ kind: "missing", letter: "a" });
    expect(hardModeViolation("manna", "annar", "nanna")).toBeNull();
  });
});
