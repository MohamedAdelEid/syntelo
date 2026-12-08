import { expect, test } from "@playwright/test";

test("sticky mega menu expands without shifting navigation or page content", async ({
  page,
}) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(page.locator("[data-wordmark-intro]")).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 96));
  await expect(page.locator("header")).toHaveAttribute("data-stuck", "");
  const row = page.getByRole("link", { name: "Home", exact: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(row).toHaveCSS("opacity", "1");
  const origin = await row.boundingBox();
  const main = await page.getByRole("main").boundingBox();
  const services = nav.getByRole("button", { name: "Services" });
  await services.hover();
  await expect(services).toHaveAttribute("aria-expanded", "true");
  await expect(nav.getByText("Cloud & DevOps")).toBeVisible();
  expect(await row.boundingBox()).toEqual(origin);
  expect(await page.getByRole("main").boundingBox()).toEqual(main);
  await services.focus();
  await page.keyboard.press("Tab");
  await expect(
    nav.getByRole("link", { name: "Explore services" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(services).toBeFocused();
  await expect(services).toHaveAttribute("aria-expanded", "false");
  await page
    .locator("header")
    .getByRole("link", { name: "Let’s talk" })
    .hover();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`English and Arabic header in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    await expect(page.locator("[data-wordmark-intro]")).toBeHidden();
    for (const y of [0, 64]) {
      await page.evaluate((top) => scrollTo(0, top), y);

      await page.getByRole("button", { name: "التبديل إلى العربية" }).click();
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: /^الهندسة التي تقوم عليها/,
        }),
      ).toBeVisible();
      await page.getByRole("button", { name: "الخدمات" }).hover();
      await expect(page.locator("#services-panel")).toHaveCSS("opacity", "1");
      await page.getByText("هندسة البرمجيات", { exact: true }).first().hover();
      await expect(
        page
          .locator("[aria-hidden=true] > span")
          .filter({ hasText: "هندسة البرمجيات" }),
      ).toBeVisible();
      await page.getByRole("button", { name: "Switch to English" }).click();
      await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    }
  });
}

test.describe("compact navigation", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
    colorScheme: "dark",
  });
  test("mobile surface reverses and leaves the document scrollable", async ({
    page,
  }) => {
    await page.emulateMedia({
      reducedMotion: "no-preference",
      colorScheme: "light",
    });
    await page.goto("/");
    const toggle = page.locator('[aria-controls="mobile-menu"]');
    const shell = page.locator("header [data-shell]");
    const panel = page.locator("#mobile-menu");
    await expect(shell).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(239, 239, 239)",
    );
    await expect(shell).toHaveCSS("border-radius", "6px");
    const width = await page.evaluate(
      () => document.documentElement.clientWidth,
    );
    await toggle.tap();
    await expect
      .poll(() => panel.evaluate((el) => el.clientHeight))
      .toBeGreaterThan(12);
    await toggle.tap();
    await toggle.tap();
    await expect(panel.getByRole("link", { name: "Work" })).toBeVisible();
    await page.mouse.move(120, 580);
    await page.mouse.wheel(0, 150);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      await page.evaluate(() => document.documentElement.clientWidth),
    ).toBe(width);
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCSS("height", "0px");
    await expect(toggle).toBeFocused();
  });
  test("touch disclosure opens and dismisses outside", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open navigation" });
    await toggle.tap();
    await expect(
      page
        .getByRole("navigation", { name: "Mobile" })
        .getByRole("link", { name: "Work" }),
    ).toBeVisible();
    await expect(page.locator("header img:visible")).toHaveAttribute(
      "src",
      "/brand/logos/horizontal/reversed.svg",
    );
    // Below the hero illustration, whose structures are links.
    await page.touchscreen.tap(10, 820);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.getByRole("button", { name: "Switch color theme" }).tap();
    await expect(page.locator("header img:visible")).toHaveAttribute(
      "src",
      "/brand/logos/horizontal/primary.svg",
    );
  });
});
