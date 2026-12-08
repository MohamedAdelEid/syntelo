import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const restrict = (patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  // Dependency direction: app -> features -> shared (never the reverse).
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: restrict([
      {
        group: ["@/app", "@/app/**", "@/features", "@/features/**"],
        message: "shared must not depend on app or features.",
      },
    ]),
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: restrict([
      {
        group: ["@/app", "@/app/**"],
        message: "features must not depend on app.",
      },
      {
        group: ["@/features/*/**"],
        message:
          "Import another feature only through its public API (@/features/<name>). Use relative paths inside a feature.",
      },
    ]),
  },
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: restrict([
      {
        group: ["@/features/*/**"],
        message: "Import features only through their public API.",
      },
    ]),
  },
  // Must stay last: disables stylistic rules that conflict with Prettier.
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "test-results/**",
    "playwright-report/**",
    ".claude/**",
    "syntelo-hero-illustration*/**",
  ]),
]);

export default eslintConfig;
