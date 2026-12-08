import Image from "next/image";
import { siteConfig } from "@/shared/config/site";

type Ink = "black" | "white";
type Appearance = "auto" | "primary" | "reversed";
type ArtworkProps = { alt?: string; height?: number };
type LogoProps = ArtworkProps &
  (
    | { layout?: "horizontal"; variant?: Appearance | Ink | "navy" }
    | { layout: "stacked"; variant?: Appearance | Ink }
    | { layout: "wordmark"; variant?: "auto" | Ink | "navy" }
  );
type MarkProps = ArtworkProps &
  (
    | { small?: false; variant?: Appearance | Ink | "navy" | "on-teal" }
    | { small: true; variant?: Appearance }
  );

function artwork(
  base: string,
  variant: string,
  light: string,
  dark: string,
  ratio: number,
  height: number,
  alt: string,
) {
  function render(ink: string, className?: string) {
    return (
      <Image
        unoptimized
        src={`/brand/${base}/${ink}.svg`}
        alt={alt}
        width={Math.round(height * ratio)}
        height={height}
        style={{ height, width: "auto" }}
        className={className}
      />
    );
  }
  return variant === "auto" ? (
    <>
      {render(light, "dark:hidden")}
      {render(dark, "hidden dark:inline-block")}
    </>
  ) : (
    render(variant)
  );
}

export function Logo({
  layout = "horizontal",
  variant = "auto",
  height,
  alt = siteConfig.name,
}: LogoProps) {
  const word = layout === "wordmark";
  return artwork(
    `logos/${layout}`,
    variant,
    word ? "navy" : "primary",
    word ? "white" : "reversed",
    word
      ? 672.96 / 164.83
      : layout === "horizontal"
        ? 894.96 / 206
        : 422.99 / 349.5,
    height ?? (layout === "stacked" ? 48 : 24),
    alt,
  );
}

export function BrandMark({
  small = false,
  variant = "auto",
  height = small ? 20 : 32,
  alt = siteConfig.name,
}: MarkProps) {
  return artwork(
    small ? "marks/small" : "marks/standard",
    variant,
    "primary",
    "reversed",
    small ? 172 / 210 : 170 / 206,
    height,
    alt,
  );
}
