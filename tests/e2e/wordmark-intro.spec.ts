import { expect, test } from "@playwright/test";

test("the entry wordmark settles and yields to the page", async ({ page }) => {
  await page.goto("/");
  const overlay = page.locator("[data-wordmark-intro]");
  await expect(overlay.locator("svg[overflow='hidden'] > g")).toHaveCount(7);
  await expect(overlay).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("letters reveal in order and slide left into their final position", async ({
  page,
}) => {
  await page.goto("/");
  const letters = page.locator(
    "[data-wordmark-intro] svg[overflow='hidden'] > g",
  );
  const frames = await letters.evaluateAll((elements) =>
    elements.map((letter) => {
      const animation = letter.getAnimations()[0];
      if (!animation) throw new Error("Letter entrance animation is missing");

      animation.pause();
      animation.currentTime = 160;
      const midReveal = getComputedStyle(letter);
      const clip = midReveal.clipPath;
      const offset = new DOMMatrixReadOnly(midReveal.transform).m41;
      animation.currentTime = 700;
      return {
        clip,
        offset,
        finalTransform: getComputedStyle(letter).transform,
      };
    }),
  );

  expect(frames).toHaveLength(7);
  expect(frames[0].offset).toBeGreaterThan(0);
  expect(frames[0].offset).toBeLessThan(18);
  expect(frames[0].clip).not.toBe("inset(0px 100% 0px 0px)");
  expect(frames[6].offset).toBe(18);
  expect(frames[6].clip).toBe("inset(0px 100% 0px 0px)");
  for (const frame of frames) {
    expect(frame.finalTransform).toBe("matrix(1, 0, 0, 1, 0, 0)");
  }
});

test("reduced motion skips the wordmark sequence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-wordmark-intro]")).toHaveCSS(
    "display",
    "none",
  );
});

test("entry and reload use the original artwork for the current theme", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/", { waitUntil: "commit" });
  const intro = page.locator("[data-wordmark-intro]");
  const darkInk = intro.locator('use[href="#intro-ink-dark"]').first();
  const lightInk = intro.locator('use[href="#intro-ink-light"]').first();
  await expect(darkInk).toHaveCSS("display", "inline");
  await expect(lightInk).toHaveCSS("display", "none");
  await expect(page.locator("#intro-ink-dark")).toHaveAttribute(
    "href",
    "/brand/logos/wordmark/white.svg",
  );
  await expect(intro.locator("svg").first()).toHaveCSS("width", "176px");
  await page.emulateMedia({ colorScheme: "light" });
  await page.reload({ waitUntil: "commit" });
  await expect(lightInk).toHaveCSS("display", "inline");
  await expect(darkInk).toHaveCSS("display", "none");
});
