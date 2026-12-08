import { expect, test } from "@playwright/test";

test("the system board follows the live locale switch on desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");

  const heading = page.getByRole("heading", { level: 1 });
  const board = page.getByRole("navigation", { name: "Explore Syntelo" });
  await expect(heading).toHaveText("The engineering behind your business");
  await expect(board.locator("svg.syn-scene")).toBeVisible();
  // One headline color, with a decorative stroke under the accented word only.
  const accent = heading.locator("span");
  await expect(accent).toHaveText("business");
  await expect(accent).toHaveCSS(
    "color",
    await heading.evaluate((element) => getComputedStyle(element).color),
  );
  await expect(accent.locator("svg[aria-hidden=true] path")).toHaveCount(4);
  expect((await heading.boundingBox())!.x).toBeLessThan(
    (await board.boundingBox())!.x,
  );
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(239, 239, 239)",
  );
  await expect(page.locator("header [data-shell]")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  for (const [name, route] of [
    ["Services", "/services"],
    ["About", "/about"],
    ["Insights", "/insights"],
    ["Work", "/work"],
  ]) {
    await expect(
      board.getByRole("link", { name, exact: true }),
    ).toHaveAttribute("href", route);
  }

  const scene = await board.locator("svg.syn-scene").getAttribute("viewBox");
  await page.getByRole("button", { name: "التبديل إلى العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const arabicBoard = page.getByRole("navigation", { name: "استكشف Syntelo" });
  await expect(heading).toHaveText("الهندسة التي تقوم عليها أعمالك");
  expect((await heading.boundingBox())!.x).toBeGreaterThan(
    (await arabicBoard.boundingBox())!.x,
  );
  await expect(arabicBoard.locator("svg.syn-scene")).toHaveAttribute(
    "viewBox",
    scene ?? "",
  );
  await expect(
    arabicBoard.getByRole("link", { name: "أعمالنا", exact: true }),
  ).toHaveAttribute("href", "/work");
});

test.describe("compact system board", () => {
  test.use({ hasTouch: true });

  test("the Arabic board stacks on mobile and supports keyboard and touch with reduced motion", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.addInitScript(() =>
      localStorage.setItem("syntelo-language", "ar"),
    );
    await page.goto("/");

    const heading = page.getByRole("heading", { level: 1 });
    const board = page.getByRole("navigation", { name: "استكشف Syntelo" });
    await expect(board).toBeVisible();
    expect((await heading.boundingBox())!.y).toBeLessThan(
      (await board.boundingBox())!.y,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(16, 18, 20)",
    );
    await expect(board.locator(".syn-e-board")).toHaveCSS(
      "animation-name",
      "none",
    );

    const work = board.getByRole("link", { name: "أعمالنا", exact: true });
    await expect(work.getByText("أعمالنا")).not.toHaveCSS("opacity", "0");
    await work.focus();
    await expect(board.locator('[data-mod="work"] .syn-focus')).toHaveCSS(
      "opacity",
      "1",
    );
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "أعمالنا", level: 1 }),
    ).toBeVisible();
    await page.goBack();
    await board
      .getByRole("link", { name: "الخدمات", exact: true })
      .getByText("الخدمات")
      .tap();
    await expect(page).toHaveURL(/\/services$/);
  });
});
