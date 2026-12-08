export function createLabelTransition(pill: HTMLElement, caption: HTMLElement) {
  // Observe intrinsic width (including padding), independent of the animated pill.
  const sizes = new ResizeObserver(([entry]) => {
    pill.style.width = `${entry.borderBoxSize[0].inlineSize}px`;
  });
  sizes.observe(caption, { box: "border-box" });

  let arrival: Animation | undefined;
  const departures = new Map<HTMLElement, Animation>();

  function reset() {
    arrival?.cancel();
    arrival = undefined;
    for (const [layer, animation] of departures) {
      animation.cancel();
      layer.remove();
    }
    departures.clear();
  }

  function show(label: string, active: boolean) {
    if (caption.textContent === label) return;
    if (active) {
      // Continue from the currently visible fraction if this arrival was interrupted.
      const opacity = arrival?.effect?.getComputedTiming().progress ?? 1;
      if (opacity > 0) {
        const layer = document.createElement("div");
        layer.className = "absolute inset-s-0 w-max px-4";
        layer.textContent = caption.textContent;
        const exit = layer.animate(
          [
            { opacity, transform: `translateY(${3 * (1 - opacity)}px)` },
            { opacity: 0, transform: "translateY(-2px)" },
          ],
          { duration: 95, easing: "ease-out", fill: "forwards" },
        );
        pill.append(layer);
        departures.set(layer, exit);
        exit.onfinish = () => {
          layer.remove();
          departures.delete(layer);
        };
      }
    }
    arrival?.cancel();
    caption.textContent = label;
    if (active) {
      arrival = caption.animate(
        [
          { opacity: 0, transform: "translateY(3px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 200, easing: "cubic-bezier(.28,.45,.25,1)" },
      );
    }
  }

  return {
    show,
    reset,
    dispose() {
      sizes.disconnect();
      reset();
    },
  };
}
