import { createLabelTransition } from "../animation/label-transition";
import { useLayoutEffect, useRef } from "react";

import {
  cursorCapabilities,
  cursorLabelOffset,
  cursorNativeTargets,
} from "../cursor-config";
import type { CursorPosition } from "../cursor-config";
import { cursorMessages } from "../locales/messages";

export function useCustomCursor() {
  const pointer = useRef<SVGSVGElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const previousPosition = useRef<CursorPosition | undefined>(undefined);
  useLayoutEffect(() => {
    const arrow = pointer.current,
      pill = badge.current,
      caption = text.current;
    if (!arrow || !pill || !caption) return;
    const media = matchMedia(cursorCapabilities);
    const page = document.documentElement;
    let subscription: AbortController | undefined;
    let frame = 0,
      active = false,
      target: EventTarget | null = null;
    let x = 0,
      y = 0,
      followX = 0,
      followY = 0,
      arrowX = 0,
      arrowY = 0,
      rotation = 0,
      labelRotation = 0,
      skew = 0;
    const transition = createLabelTransition(pill, caption);
    const labelChanges = new MutationObserver(() => {
      if (!active) return;
      const element = document.elementFromPoint(x, y);
      target = null;
      if (element) follow(element, x, y);
    });
    function hide() {
      active = false;
      labelChanges.disconnect();
      target = null;
      page.removeAttribute("data-custom-cursor");
      cancelAnimationFrame(frame);
      frame = 0;
      transition.reset();
    }
    function paint() {
      frame = 0;
      if (!arrow || !pill) return;
      const arrowDx = (x - arrowX) * 0.18;
      arrowX += arrowDx;
      arrowY += (y - arrowY) * 0.18;
      const labelDx = (x - followX) * 0.09,
        labelDy = (y - followY) * 0.09;
      followX += labelDx;
      followY += labelDy;
      const arrowTilt = Math.max(-28, Math.min(28, arrowDx * 3.2));
      const labelTilt = Math.max(-10, Math.min(10, labelDx * 1.4));
      const labelSkew = Math.max(-6, Math.min(6, labelDy * 1.1));
      rotation += (arrowTilt - rotation) * 0.2;
      labelRotation += (labelTilt - labelRotation) * 0.15;
      skew += (labelSkew - skew) * 0.15;
      arrow.style.transform = `translate3d(${arrowX}px,${arrowY}px,0) rotate(${rotation}deg)`;
      pill.style.transform = `translate3d(${followX + cursorLabelOffset}px,${followY + cursorLabelOffset}px,0) rotate(${labelRotation}deg) skewX(${skew}deg)`;
      if (
        Math.hypot(x - arrowX, y - arrowY) >= 0.35 ||
        Math.hypot(x - followX, y - followY) >= 0.35 ||
        Math.max(
          Math.abs(rotation - arrowTilt),
          Math.abs(labelRotation - labelTilt),
          Math.abs(skew - labelSkew),
        ) >= 0.12
      )
        frame = requestAnimationFrame(paint);
    }
    function follow(element: Element, clientX: number, clientY: number) {
      if (element !== target) {
        target = element;
        if (element.closest(cursorNativeTargets)) {
          hide();
          target = element;
          return;
        }
        const control = element.closest("[data-cursor-label]");
        labelChanges.disconnect();
        labelChanges.observe(page, { attributeFilter: ["lang"] });
        if (control)
          labelChanges.observe(control, {
            attributes: true,
            attributeFilter: ["data-cursor-label", "data-cursor-type"],
          });
        const label =
          control?.getAttribute("data-cursor-label")?.trim() ||
          cursorMessages[page.lang === "ar" ? "ar" : "en"].cursorFallback;
        const isLink = control?.getAttribute("data-cursor-type") === "link";
        arrow?.toggleAttribute("data-cursor-link", isLink);
        const accent = control?.getAttribute("data-cursor-color")?.trim() || "";
        arrow?.style.setProperty("--cursor-accent", accent);
        pill?.style.setProperty("--cursor-accent", accent);
        transition.show(label, active);
      } else if (!active) return;
      x = clientX;
      y = clientY;
      if (!active) {
        arrowX = followX = x;
        arrowY = followY = y;
        rotation = labelRotation = skew = 0;
        paint();
        active = true;
        page.setAttribute("data-custom-cursor", "");
      } else if (!frame) {
        frame = requestAnimationFrame(paint);
      }
    }
    function track(event: PointerEvent) {
      if (!event.isTrusted) return;
      if (event.pointerType === "mouse" && event.target instanceof Element) {
        follow(event.target, event.clientX, event.clientY);
      } else if (active) {
        hide();
      }
    }
    function configure() {
      subscription?.abort();
      hide();
      if (!media.matches || !caption) return;
      subscription = new AbortController();
      const options = {
        passive: true,
        signal: subscription.signal,
        capture: true,
      };
      for (const name of [
        "pointermove",
        "pointerover",
        "pointerdown",
        "pointerup",
      ] as const)
        document.addEventListener(name, track, options);
      document.addEventListener(
        "pointerout",
        (e) => {
          if (!e.relatedTarget) hide();
        },
        options,
      );
      document.addEventListener("pointercancel", hide, options);
      document.addEventListener("dragstart", hide, options);
      document.addEventListener("visibilitychange", hide, options);
      window.addEventListener("blur", hide, options);
    }
    configure();
    const entry = window.takeSynteloPointer?.() ?? previousPosition.current;
    if (entry && media.matches) {
      const element = document.elementFromPoint(entry.x, entry.y);
      if (element) follow(element, entry.x, entry.y);
    }
    media.addEventListener("change", configure);
    return () => {
      media.removeEventListener("change", configure);
      subscription?.abort();
      previousPosition.current = active ? { x, y } : undefined;
      hide();
      transition.dispose();
    };
  }, []);
  return { pointer, badge, text };
}
