export const LENGTHS = [5, 6, 7] as const;
export type WordLength = (typeof LENGTHS)[number];

export const MAX_GUESSES = 6;

export type LetterState = "correct" | "wrongPlace" | "incorrect";
