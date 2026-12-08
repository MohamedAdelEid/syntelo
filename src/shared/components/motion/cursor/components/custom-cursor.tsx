"use client";

import { cursorMessages } from "../locales/messages";
import { useCustomCursor } from "../hooks/use-custom-cursor";

export function CustomCursor() {
  const { pointer, badge, text } = useCustomCursor();
  return (
    <>
      <svg
        aria-hidden="true"
        ref={pointer}
        className="group pointer-events-none invisible fixed top-0 left-0 z-9999 fill-[var(--cursor-accent,var(--cursor-fill))] stroke-(--cursor-outline) drop-shadow-[0_3px_6px_var(--cursor-shadow)] transition-[fill] duration-300 ease-out select-none cursor-active:visible"
        width="26"
        height="26"
        viewBox="0 0 26 26"
      >
        <path
          className="group-data-cursor-link:hidden"
          d="M3 2L22 12.5L13.2 14.2L9.5 22.5L3 2Z"
          strokeLinejoin="round"
          strokeWidth="1.4"
        />
        <path
          className="hidden group-data-cursor-link:inline"
          d="M5 9V4a2 2 0 0 1 4 0v6-1a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v4c0 4-2.8 7-7 7h-2c-2.4 0-4-1-5.3-3l-4-6.2a1.9 1.9 0 0 1 3.1-2.2L9 14"
          strokeLinejoin="round"
          strokeWidth="1.4"
        />
      </svg>
      <div
        aria-hidden="true"
        ref={badge}
        className="pointer-events-none invisible fixed top-0 left-0 z-9998 flex h-[30px] w-max origin-left items-center overflow-hidden rounded-full bg-[var(--cursor-accent,var(--cursor-fill))] text-[13px]/[1.5] font-medium whitespace-nowrap text-(--cursor-ink) transition-[background-color,width] duration-[300ms,200ms] ease-[ease-out,cubic-bezier(.22,.75,.22,1)] [contain:layout_paint] select-none motion-reduce:transition-none cursor-active:visible"
      >
        <span className="inline-block w-max shrink-0 px-4" ref={text}>
          {cursorMessages.en.cursorFallback}
        </span>
      </div>
    </>
  );
}
