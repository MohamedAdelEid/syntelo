import { expect, test } from "@playwright/test";

test("eyebrow slides, resizes around its center, loops, and can be paused", async ({
  page,
}) => {
  await page.goto("/");
  const pill = page.getByRole("button", { name: "Pause message rotation" });
  const rows = pill.locator("[data-eyebrow-row]");
  await expect(pill).toBeEnabled();
  await page.evaluate(() => document.fonts.ready);

  const frames = await pill.evaluate((element) => {
    type Frame = {
      center: number;
      width: number;
      rows: { index: number; offset: number; textVisible: boolean }[];
    };
    return new Promise<Frame[]>((resolve) => {
      const rows = Array.from(element.querySelectorAll("[data-eyebrow-row]"));
      const frames: Frame[] = [];
      const start = performance.now();
      function sample(now: number) {
        const mask = element.getBoundingClientRect();
        frames.push({
          center: mask.x + mask.width / 2,
          width: mask.width,
          rows: rows.flatMap((row, index) => {
            const style = getComputedStyle(row);
            if (style.visibility !== "visible") return [];
            const text = row.lastElementChild?.getBoundingClientRect();
            return [
              {
                index,
                offset: row.getBoundingClientRect().top - mask.top,
                textVisible:
                  !!text &&
                  Number(style.opacity) > 0.1 &&
                  Math.min(text.bottom, mask.bottom) -
                    Math.max(text.top, mask.top) >
                    2,
              },
            ];
          }),
        });
        if (now - start < 11000) requestAnimationFrame(sample);
        else resolve(frames);
      }
      requestAnimationFrame(sample);
    });
  });
  const initial = frames[0];
  const narrow = Math.min(...frames.map(({ width }) => width));
  expect(
    frames.every(({ center }) => Math.abs(center - initial.center) < 1),
  ).toBe(true);
  expect(narrow).toBeLessThan(initial.width);
  expect(
    frames.every(({ rows }) => rows.some(({ textVisible }) => textVisible)),
  ).toBe(true);
  expect(
    frames.some(({ rows }) => rows.length === 1 && rows[0].index === 2),
  ).toBe(true);
  expect(
    frames.some(
      ({ rows, width }) =>
        rows.length === 2 &&
        rows[0].index === 0 &&
        rows[0].offset < 0 &&
        rows[1].index === 1 &&
        rows[1].offset > 0 &&
        width < initial.width &&
        width > narrow,
    ),
  ).toBe(true);
  await expect(rows.first()).toHaveCSS("visibility", "visible");
  await expect(rows.nth(2)).toHaveCSS("visibility", "hidden");
  await pill.focus();
  await page.keyboard.press("Space");
  await expect(pill).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(3600);
  await expect(rows.first()).toHaveCSS("visibility", "visible");
  await expect(rows.nth(1)).toHaveCSS("visibility", "hidden");
});

test("eyebrow suspends rotation offscreen and in an inactive tab", async ({
  page,
}) => {
  await page.goto("/");
  const pill = page.getByRole("button", { name: "Pause message rotation" });
  const next = pill.locator("[data-eyebrow-row]").nth(1);
  await expect(pill).toBeEnabled();

  await page.evaluate(() => {
    document.body.style.minHeight = "200vh";
    scrollTo(0, innerHeight);
  });
  await expect(pill).not.toBeInViewport();
  await page.waitForTimeout(3600);
  await expect(next).toBeHidden();

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    scrollTo(0, 0);
  });
  await expect(pill).toBeInViewport();
  await page.waitForTimeout(3600);
  await expect(next).toBeHidden();

  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(next).toBeVisible();
});

test("Static Arabic eyebrow fits a narrow dark layout", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.addInitScript(() =>
    localStorage.setItem("syntelo-language", "ar"),
  );
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveClass(/dark/);
  const pill = page.getByRole("button", { name: "إيقاف تدوير الرسائل مؤقتًا" });
  await expect(pill).toBeDisabled();
  await expect(pill.locator("[data-eyebrow-row]").first()).toHaveText(
    "شركة تصميم وتقنية",
  );
  await expect(pill.locator("[data-eyebrow-row]").first()).toBeVisible();
  await expect(pill.locator("[data-eyebrow-row]").nth(1)).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
