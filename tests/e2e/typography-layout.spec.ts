import { expect, test } from "@playwright/test";

for (const { locale, family } of [
  { locale: "en", family: /^Geist/ },
  { locale: "ar", family: /^"Thmanyah Sans"/ },
]) {
  test(`${locale} text uses its local typeface`, async ({ page, baseURL }) => {
    const fonts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "font") fonts.push(request.url());
    });
    await page.addInitScript(
      (value) => localStorage.setItem("syntelo-language", value),
      locale,
    );
    await page.goto("/");

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCSS("font-family", family);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    expect(fonts.length).toBeGreaterThan(0);
    for (const url of fonts) expect(url.startsWith(baseURL!)).toBe(true);
    expect(fonts.some((url) => url.includes("thmanyah"))).toBe(locale === "ar");
    if (locale === "ar") {
      await expect(heading).toHaveCSS("letter-spacing", "normal");
    }
  });
}

for (const width of [390, 1280, 1920]) {
  test(`header and hero share their edges at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const logo = await page
      .locator("header")
      .getByRole("link", { name: "Home", exact: true })
      .boundingBox();
    const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
    expect(heading!.x).toBeCloseTo(logo!.x, 0);
  });
}
