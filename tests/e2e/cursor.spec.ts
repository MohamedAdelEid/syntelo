import { expect, test } from "@playwright/test";

test("reload shows one cursor and a stationary press activates the custom cursor", async ({
  page,
}) => {
  await page.goto("/");
  await page.mouse.move(160, 120);
  const arrow = page.locator('svg[aria-hidden="true"][viewBox="0 0 26 26"]');
  await expect(arrow).toBeVisible();
  let resumeScripts = () => {};
  const scriptsReady = new Promise<void>((resolve) => {
    resumeScripts = resolve;
  });
  await page.route("**/_next/static/**/*.js", async (route) => {
    await scriptsReady;
    await route.continue();
  });
  try {
    await page.reload({ waitUntil: "commit" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(arrow).toBeHidden();
    await expect(page.locator("body")).not.toHaveCSS("cursor", "none");
  } finally {
    resumeScripts();
  }
  await expect
    .poll(() => page.evaluate(() => typeof window.takeSynteloPointer))
    .toBe("undefined");
  await page.mouse.down();
  try {
    await expect(arrow).toBeVisible();
    await expect(arrow).toHaveCSS("transform", "matrix(1, 0, 0, 1, 160, 120)");
    await page.mouse.move(200, 150, { steps: 3 });
    await expect(arrow).toBeVisible();
    await expect(page.locator("body")).toHaveCSS("cursor", "none");
  } finally {
    await page.mouse.up();
  }
  await expect(arrow).toBeVisible();
});

test("the cursor picks up entry coordinates after hydration on refresh", async ({
  page,
}) => {
  await page.goto("/");
  let resumeScripts = () => {};
  const scriptsReady = new Promise<void>((resolve) => {
    resumeScripts = resolve;
  });
  await page.route("**/_next/static/**/*.js", async (route) => {
    await scriptsReady;
    await route.continue();
  });

  try {
    await page.reload({ waitUntil: "commit" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.mouse.move(160, 120);
    await expect(page.locator("body")).not.toHaveCSS("cursor", "none");
  } finally {
    resumeScripts();
  }

  const arrow = page.locator('svg[aria-hidden="true"][viewBox="0 0 26 26"]');
  await expect(arrow).toBeVisible();
  await expect(arrow).toHaveCSS("transform", "matrix(1, 0, 0, 1, 160, 120)");
  await expect(page.locator("body")).toHaveCSS("cursor", "none");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`cursor follows rapid target changes in ${colorScheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/missing-cursor-test");
    const link = page.getByRole("link", { name: "Back to home" });
    await link.evaluate((el) => el.setAttribute("data-cursor-label", "Open"));
    await link.hover();
    const caption = page
      .locator("[aria-hidden=true] > span")
      .filter({ hasText: /^(Open|Work|You)$/ });
    await expect(caption).toHaveText("Open");
    const pill = caption.locator("..");
    const accent =
      colorScheme === "dark" ? "rgb(237, 242, 244)" : "rgb(18, 23, 28)";
    await expect(pill).toHaveCSS("background-color", accent);
    await expect(pill).toHaveCSS("font-family", /^Geist/);
    await expect(pill).toHaveCSS("font-weight", "500");
    await expect(pill).toHaveCSS("height", "30px");
    const arrow = page.locator('svg[aria-hidden="true"][viewBox="0 0 26 26"]');
    await expect(arrow).toHaveCSS("fill", accent);
    await expect(arrow).toHaveCSS("stroke", "rgb(255, 255, 255)");
    await link.evaluate((el) => {
      const button = document.createElement("button");
      button.dataset.cursorLabel = "Work";
      button.dataset.cursorColor = "#c05a3a";
      button.textContent = "Work";
      el.after(button);
    });
    const button = page.getByRole("button", { name: "Work" });
    await button.hover();
    await expect(pill).toHaveCSS("background-color", "rgb(192, 90, 58)");
    for (let i = 0; i < 3; i++) {
      await button.hover();
      expect(await caption.textContent()).toBe("Work");
      await link.hover();
      expect(await caption.textContent()).toBe("Open");
    }
    await page.mouse.move(10, 10);
    await expect(caption).toHaveText("You");
    await page.evaluate(() => {
      const input = document.createElement("input");
      input.setAttribute("aria-label", "Name");
      document.querySelector("main")?.append(input);
      document.body.style.minHeight = "200vh";
    });
    await page.getByRole("textbox").hover();
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-custom-cursor",
      "",
    );
    await page.mouse.wheel(0, 250);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.mouse.move(20, 20);
    await expect(caption).toBeHidden();
  });
}
test("the default cursor caption follows a keyboard language switch", async ({
  page,
}) => {
  await page.goto("/");
  await page.mouse.move(10, 120);
  const caption = page
    .locator("[aria-hidden=true] > span")
    .filter({ hasText: /^(You|أنت)$/ });
  await expect(caption).toHaveText("You");
  await page
    .getByRole("button", { name: "التبديل إلى العربية" })
    .press("Enter");
  await expect(caption).toHaveText("أنت");
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true });
  test("keeps native interaction", async ({ page }) => {
    await page.goto("/missing-cursor-test");
    await page.getByRole("link", { name: "Back to home" }).tap();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-custom-cursor",
      "",
    );
  });
});
test("the pill fits long captions and settles on the latest hover", async ({
  page,
}) => {
  await page.goto("/missing-cursor-test");
  const link = page.getByRole("link", { name: "Back to home" });
  const label = "Explore the complete project";
  await link.evaluate(
    (element, value) => element.setAttribute("data-cursor-label", value),
    label,
  );
  await page.mouse.move(10, 10);
  const caption = page
    .locator("[aria-hidden=true] > span")
    .filter({ hasText: /^(You|Explore the complete project)$/ });
  await expect(caption).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const width = () => caption.evaluate((el) => el.parentElement!.offsetWidth);
  const short = await width();
  await link.hover();
  await expect(caption).toHaveText(label);
  const long = await caption.evaluate((el) => (el as HTMLElement).offsetWidth);
  expect(long).toBeGreaterThan(short);
  await expect.poll(width).toBe(long);
  await page.mouse.move(10, 10);
  await link.hover();
  await page.mouse.move(10, 10);
  await expect(caption).toHaveText("You");
  await expect.poll(width).toBe(short);
  await expect(caption.locator("..").locator(":scope > div")).toHaveCount(0);
});
