import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { routes, serviceIds } from "@/shared/config/navigation";
import type { ServiceMessages } from "@/shared/locales/services/messages";

export const navItem =
  "flex min-h-11 items-center gap-1 rounded-sm px-4 text-nav transition-colors hover:text-muted-foreground focus-visible:outline-2";

export function ContactLink({ label }: { label: string }) {
  return (
    <Link
      href={routes.contact}
      data-cursor-label={label}
      className="group relative isolate inline-flex min-h-11 items-center justify-center gap-4 overflow-hidden rounded-sm bg-primary px-5 text-button text-primary-foreground before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-primary-foreground/15 before:transition-transform before:duration-300 hover:before:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:before:transition-none"
    >
      {label}{" "}
      <ArrowUpRight
        size={16}
        aria-hidden
        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
      />
    </Link>
  );
}

export function Categories({ label, names }: ServiceMessages) {
  return (
    <ul
      aria-label={label}
      className="grid divide-y divide-border/60 px-5 text-base tracking-tight [&>li]:py-2.5"
    >
      {serviceIds.map((id) => (
        <li key={id} data-cursor-label={names[id]}>
          {names[id]}
        </li>
      ))}
    </ul>
  );
}

export function ExploreServices({ label }: { label: string }) {
  return (
    <Link className={navItem} href={routes.services} data-cursor-label={label}>
      {label}
      <ArrowUpRight aria-hidden size={16} />
    </Link>
  );
}
