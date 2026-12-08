import { useEffect, useRef, useState } from "react";

export function useHeaderDisclosures() {
  const header = useRef<HTMLElement>(null);
  const servicesButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<"services" | "mobile" | null>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setOpen(null);
    };
    const breakpoint = matchMedia("(min-width: 64rem)");
    const close = () => setOpen(null);
    breakpoint.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      breakpoint.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [open]);

  return { header, servicesButton, menuButton, open, setOpen };
}
export type HeaderDisclosures = ReturnType<typeof useHeaderDisclosures>;
