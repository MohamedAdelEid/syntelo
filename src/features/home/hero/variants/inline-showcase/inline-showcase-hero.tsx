import { HeroActions } from "../../components/hero-actions";
import { HeroDescription } from "../../components/hero-description";
import { HeroEyebrow } from "../../components/hero-eyebrow";
import { HeroHeadline } from "../../components/hero-headline";
import { HeroInlineShowcase } from "../../components/hero-inline-showcase";
import { heroMessages } from "../../locales/messages";

export function InlineShowcaseHero() {
  const { en, ar } = heroMessages;
  return (
    <>
      <HeroEyebrow />
      <HeroHeadline messages={{ en: en.headline, ar: ar.headline }}>
        <HeroInlineShowcase />
      </HeroHeadline>
      <HeroDescription messages={{ en: en.description, ar: ar.description }} />
      <HeroActions />
    </>
  );
}
