import { expect, test } from "@playwright/test";
import path from "path";

// Runs against production `npx next start -p 4173` (see playwright.config.ts). Not an iPhone or Drive upload check.
test("imports a generated tone, plays it, and reopens it offline", async ({ page, context }) => {
  await page.goto("/");
  await page.getByText("Nothing in the library yet").waitFor();
  await page.getByLabel("Import audio").setInputFiles(path.join(process.cwd(), "public", "fixtures", "tone.wav"));
  await expect(page.getByText("Available offline")).toBeVisible();
  await page.getByRole("listitem").getByRole("button", { name: "Play" }).click();
  await expect(page.getByRole("contentinfo").getByRole("button", { name: "Pause" })).toBeVisible();
  await page.getByRole("link", { name: "Playlists" }).click();
  await expect(page.getByRole("heading", { name: "Playlists" })).toBeVisible();
  await expect(page.getByRole("contentinfo").getByRole("button", { name: "Pause" })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.goto("/");
  await expect(page.getByText("Available offline")).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Fujara" })).toBeVisible();
  await expect(page.getByText("Available offline")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Available offline")).toBeVisible();
});

test("filters the local library and displays the indexed playlist", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Nothing in the library yet").waitFor();
  await page.getByLabel("Import audio").setInputFiles(path.join(process.cwd(), "public", "fixtures", "tone.wav"));
  await expect(page.getByText("Available offline")).toBeVisible();

  await page.getByRole("link", { name: "Playlists" }).click();
  await page.getByLabel("Playlist name").fill("Road trip");
  await page.getByRole("button", { name: "Create playlist" }).click();
  await expect(page.getByRole("heading", { name: "Road trip" })).toBeVisible();

  await page.getByRole("link", { name: "Library" }).click();
  const search = page.getByRole("textbox", { name: "Search library" });
  await search.fill("does not exist");
  await expect(page.getByRole("button", { name: "Play tone", exact: true })).toHaveCount(0);
  await search.fill("  TONE  ");
  await page.getByRole("button", { name: "Add tone to Road trip" }).click();

  await page.getByRole("link", { name: "Playlists" }).click();
  await expect(page.getByRole("article").getByRole("listitem")).toContainText("1. tone");
});
