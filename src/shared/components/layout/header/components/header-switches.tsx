import { Globe, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { selectLocale, type Locale } from "@/shared/lib/locale";

export function ThemeSwitch({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label={label}
      data-cursor-label={label}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="group relative grid size-11 shrink-0 place-items-center rounded-sm focus-visible:outline-2"
    >
      <Moon
        size={17}
        aria-hidden
        className="absolute animate-theme-icon transition-[rotate] duration-200 group-hover:-rotate-12 motion-reduce:transition-none dark:hidden"
      />
      <Sun
        size={17}
        aria-hidden
        className="absolute hidden transition-[rotate] duration-200 motion-reduce:transition-none dark:block dark:animate-theme-icon dark:group-hover:rotate-12"
      />
    </button>
  );
}

export function LanguageSwitch({
  locale,
  label,
}: {
  locale: Locale;
  label: string;
}) {
  const nextLocale = locale === "ar" ? "en" : "ar";
  return (
    <button
      type="button"
      lang={nextLocale}
      aria-label={label}
      data-cursor-label={label}
      onClick={() => selectLocale(nextLocale)}
      className="group grid h-11 min-w-11 place-items-center overflow-hidden px-1 text-sm font-medium focus-visible:outline-2"
    >
      <span className="grid place-items-center transition-transform duration-200 ease-out group-hover:-rotate-12 group-active:scale-90 motion-reduce:transform-none motion-reduce:transition-none">
        <Globe
          key={label}
          size={19}
          strokeWidth={1.65}
          aria-hidden
          className="animate-theme-icon motion-reduce:animate-none"
        />
      </span>
    </button>
  );
}
