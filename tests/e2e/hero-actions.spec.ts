import { expect, test } from "@playwright/test";

// Covers the Inline Showcase variant, which Home does not currently render.
// Remove this skip when that variant is selected in features/home/hero/index.ts.
test.skip(true, "Inline Showcase hero is not the active variant");

test("hero actions follow the description in keyboard order and link to the configured routes", async ({
  page,
}) => {
  await page.goto("/");
  const main = page.getByRole("main");
  const project = main.getByRole("link", { name: "Start a project" });
  const work = main.getByRole("link", { name: "Explore our work" });

  await expect(project).toHaveAttribute("href", "/contact");
  await expect(work).toHaveAttribute("href", "/work");
  await expect(work).toHaveAttribute("data-cursor-label", "View portfolio");

  await main.getByRole("link", { name: "AI & automation" }).press("Tab");
  await expect(project).toBeFocused();
  await expect(project).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Tab");
  await expect(work).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/work$/);
});

test("Arabic hero actions stack on narrow screens and respect reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.addInitScript(() =>
    localStorage.setItem("syntelo-language", "ar"),
  );
  await page.goto("/");

  const main = page.getByRole("main");
  const project = main.getByRole("link", { name: "ابدأ مشروعًا" });
  const work = main.getByRole("link", { name: "استكشف أعمالنا" });

  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(project).toHaveAttribute("data-cursor-label", "ابدأ مشروعًا");
  await expect(project).toHaveCSS("animation-name", "none");
  await expect(work).toHaveCSS("animation-name", "none");
  const projectBox = await project.boundingBox();
  const workBox = await work.boundingBox();
  expect(projectBox?.width).toBe(workBox?.width);
  expect(workBox?.y).toBeGreaterThan((projectBox?.y ?? 0) + 44);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
