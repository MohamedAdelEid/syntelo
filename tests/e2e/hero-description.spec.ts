import { expect, test } from "@playwright/test";

// Covers the Inline Showcase variant, which Home does not currently render.
// Remove this skip when that variant is selected in features/home/hero/index.ts.
test.skip(true, "Inline Showcase hero is not the active variant");

test("hero service links reveal the configured groups and return keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(
    main.getByText(
      "From custom software and web & mobile apps to AI & automation — built around your business.",
      { exact: true },
    ),
  ).toBeVisible();

  for (const { label, categories } of [
    { label: "custom software", categories: ["Software Engineering"] },
    {
      label: "web & mobile apps",
      categories: ["Web Development", "Mobile Development"],
    },
    { label: "AI & automation", categories: ["AI & Automation"] },
  ]) {
    const link = main.getByRole("link", { name: label, exact: true });
    await link.press("Enter");

    const services = main.getByRole("region", { name: "Services" });
    await expect(services).toBeFocused();
    await expect(services.getByRole("listitem")).toHaveText(categories);
    await page.keyboard.press("Tab");
    await expect(
      services.getByRole("link", { name: "Back to description" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(services).toBeHidden();
    await expect(link).toBeFocused();
  }
});

test("Arabic service links fit a narrow dark viewport and respect reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.addInitScript(() =>
    localStorage.setItem("syntelo-language", "ar"),
  );
  await page.goto("/");

  const main = page.getByRole("main");
  const description = main.getByRole("paragraph").filter({
    hasText: "من البرمجيات المخصصة",
  });
  const link = description.getByRole("link", {
    name: "تطبيقات الويب والجوال",
    exact: true,
  });
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(description).toHaveCSS("animation-name", "none");
  await link.click();
  await expect(
    main.getByRole("region", { name: "الخدمات" }).getByRole("listitem"),
  ).toHaveText(["تطوير الويب", "تطوير تطبيقات الجوال"]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
