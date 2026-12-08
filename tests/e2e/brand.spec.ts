import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BrandMark, Logo } from "@/shared/components/brand/logo";

test("shared brand components resolve the approved artwork in each theme", async ({
  page,
}) => {
  await page.goto("/");
  const markup = renderToStaticMarkup(
    createElement(
      "section",
      { "aria-label": "Brand samples" },
      createElement(Logo),
      createElement(Logo, { layout: "stacked" }),
      createElement(Logo, { layout: "wordmark" }),
      createElement(BrandMark),
      createElement(BrandMark, { small: true }),
    ),
  );
  await page.evaluate(
    (html) => document.body.insertAdjacentHTML("beforeend", html),
    markup,
  );
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(page.locator("html")).toHaveClass(new RegExp(colorScheme));
    const visible = page
      .getByRole("region", { name: "Brand samples" })
      .locator("img:visible");
    await expect(visible).toHaveCount(5);
    const ink = colorScheme === "light" ? "primary" : "reversed";
    const paths = [
      `logos/horizontal/${ink}`,
      `logos/stacked/${ink}`,
      `logos/wordmark/${colorScheme === "light" ? "navy" : "white"}`,
      `marks/standard/${ink}`,
      `marks/small/${ink}`,
    ];
    for (const [i, path] of paths.entries()) {
      const img = visible.nth(i);
      await expect(img).toHaveAttribute("src", `/brand/${path}.svg`);
      await img.evaluate((el) => {
        if (el instanceof HTMLImageElement) return el.decode();
      });
    }
  }
});
