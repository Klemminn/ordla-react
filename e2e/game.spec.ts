import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const schedule = JSON.parse(readFileSync("src/data/schedule.json", "utf8"));
const START = `${schedule.firstDate}T12:00:00Z`;
const [first, second] = schedule[5] as string[];

const stats = (gamesPlayed = 0) => ({
  currentStreak: 3, maxStreak: 9, gamesPlayed, gamesWon: gamesPlayed,
  numberOfGuesses: { 1: 0, 2: 0, 3: gamesPlayed, 4: 0, 5: 0, 6: 0, failed: 0 },
});
const empty = ["", "", "", "", "", ""];

/** Opens the game as someone who has played the 2022 version before. */
const open = async (page: Page, { time = START, settings = {} } = {}) => {
  await page.clock.install({ time: new Date(time) });
  await page.addInitScript(
    ([game, saved]) => {
      if (localStorage.getItem("gameState")) return;
      localStorage.setItem("gameState", game);
      localStorage.setItem("settingsState", saved);
    },
    [
      JSON.stringify({
        wordLength: 5, daysFromLaunch: 100,
        5: { isFinished: true, correctGuess: 3, guesses: empty, solution: "dagur", statistics: stats(50) },
        6: { isFinished: false, correctGuess: -1, guesses: empty, solution: "hungur", statistics: stats() },
        7: { isFinished: false, correctGuess: -1, guesses: empty, solution: "ofursti", statistics: stats() },
      }),
      JSON.stringify({ isDarkTheme: false, isHardMode: false, ...settings }),
    ]
  );
  await page.goto("/");
  // Once the word list is in, the game has mounted and listens to the keyboard.
  await page.waitForLoadState("networkidle");
};

const tap = async (page: Page, word: string) => {
  for (const letter of word) {
    await page.locator(".key", { hasText: new RegExp(`^${letter}$`) }).click();
  }
  await page.getByRole("button", { name: "Giska" }).click();
};
const row = (page: Page, n: number) => page.getByRole("group", { name: `Tilraun ${n}` });
/** Lets the flip animation finish. */
const reveal = (page: Page) => page.clock.runFor(4000);

test("winning shows the result, counts it and leads on to the next word", async ({ page }) => {
  await open(page);
  await tap(page, second);
  await expect(row(page, 1).locator(".flip")).toHaveCount(5);
  await reveal(page);
  await tap(page, first);
  await reveal(page);
  await expect(page.getByRole("heading", { name: "Leyst í 2 tilraunum" })).toBeVisible();
  await expect(page.getByRole("link", { name: /málið\.is/ })).toHaveAttribute("href", `https://malid.is/leit/${encodeURIComponent(first)}`);

  await page.getByRole("button", { name: "Tölfræði" }).click();
  await expect(page.locator(".numbers")).toContainText("51");
  await page.keyboard.press("Escape");

  await page.reload();
  await expect(page.getByRole("heading", { name: "Leyst í 2 tilraunum" })).toBeVisible();
  await page.getByRole("button", { name: "Spila 6 stafa orðið" }).click();
  await expect(row(page, 1).locator(".tile")).toHaveCount(6);
});

test("losing shows the word", async ({ page }) => {
  await open(page);
  for (let i = 0; i < 6; i++) {
    await tap(page, second);
    await reveal(page);
  }
  await expect(page.locator(".result h2")).toHaveText(`Orðið var ${first}`);
  await expect(page.locator(".lengths .lost")).toContainText("Tókst ekki");
});

test("a word that does not exist costs nothing", async ({ page }) => {
  await open(page);
  await tap(page, "ððððð");
  await expect(page.getByRole("status")).toHaveText("ÐÐÐÐÐ er ekki í orðaforðanum");
  await expect(page.locator(".lengths button").first()).toContainText("Óleyst");
});

test("hard mode refuses a guess that ignores a hint", async ({ page }) => {
  await open(page, { settings: { isHardMode: true } });
  // First day's word is "hakka": "hanki" gives h, a and k.
  expect(first).toBe("hakka");
  await tap(page, "hanki");
  await reveal(page);
  await tap(page, "lundi");
  await expect(page.getByRole("status")).toHaveText("H á að vera í reit 1");
});

test("typing works, also with the separate accent key", async ({ page }) => {
  await open(page);
  await page.keyboard.type("sk");
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent("keydown", { key: "Dead" }));
    dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
  });
  await page.keyboard.type("lx");
  await page.keyboard.press("Backspace");
  await expect(row(page, 1)).toHaveText("skál");
});

test("Enter submits after another word length was clicked", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: /7 stafir/ }).click();
  await page.keyboard.type("ryksuga");
  await page.keyboard.press("Enter");
  await reveal(page);
  await expect(page.getByRole("button", { name: /7 stafir/ })).toContainText("1 af 6");
});

test("the last result does not show in the tab before the tiles have turned", async ({ page }) => {
  await open(page);
  await tap(page, first);
  await expect(page.locator(".lengths button").first()).toContainText("Óleyst");
  await reveal(page);
  await expect(page.locator(".lengths button").first()).toContainText("Leyst í 1");
});

test("a tab left open moves on at midnight", async ({ page }) => {
  await open(page, { time: `${schedule.firstDate}T23:59:30Z` });
  await tap(page, second);
  await page.clock.runFor(40_000);
  await expect(page.locator(".tile.typed, .tile.incorrect, .tile.correct")).toHaveCount(0);
  await tap(page, second);
  await reveal(page);
  await expect(page.getByRole("heading", { name: "Leyst í fyrstu tilraun" })).toBeVisible();
});

test("a new player meets the game, with the rules one tap away", async ({ page }) => {
  await page.goto("/");
  await expect(row(page, 1)).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Leiðbeiningar" }).click();
  await expect(page.getByRole("dialog", { name: "Svona er spilað" })).toBeVisible();
  await page.getByRole("button", { name: "Loka" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("nothing overflows on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page);
  await page.getByRole("button", { name: /7 stafir/ }).click();
  const fits = await page.evaluate(() => {
    const board = document.querySelector(".board")!.getBoundingClientRect();
    const keyboard = document.querySelector(".keyboard")!.getBoundingClientRect();
    const tabs = document.querySelector(".lengths")!.getBoundingClientRect();
    return {
      sideways: document.documentElement.scrollWidth <= innerWidth,
      down: keyboard.bottom <= innerHeight,
      clear: board.top >= tabs.bottom && board.bottom <= keyboard.top,
      width: board.right <= innerWidth && board.left >= 0,
    };
  });
  expect(fits).toEqual({ sideways: true, down: true, clear: true, width: true });
});
