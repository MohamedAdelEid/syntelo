import { expect, test } from "@playwright/test";

test("home page renders without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test.describe("theme", () => {
  test.use({ colorScheme: "dark" });

  test("follows the system preference without a flash", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});

test("persisted theme overrides the system preference", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("the selected language persists on the not-found page", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "التبديل إلى العربية" })
    .press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");

  const response = await page.goto("/missing-localization-test");
  expect(response?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(
    page.getByRole("heading", { name: "الصفحة غير موجودة" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "العودة إلى الرئيسية" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
});
