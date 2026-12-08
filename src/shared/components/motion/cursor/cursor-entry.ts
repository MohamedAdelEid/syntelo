import {
  cursorCapabilities,
  cursorNativeTargets,
  type CursorPosition,
} from "./cursor-config";

declare global {
  interface Window {
    takeSynteloPointer?: () => CursorPosition | undefined;
  }
}

// Capture real pointer input while the cursor is waiting for hydration.
export const captureEntryPointer = `(() => {
  if (!matchMedia(${JSON.stringify(cursorCapabilities)}).matches) return;
  const capture = new AbortController();
  const options = { capture: true, passive: true, signal: capture.signal };
  let pointer;
  function clear() { pointer = undefined; }
  for (const name of ["pointerover", "pointermove", "pointerdown", "pointerup"]) {
    document.addEventListener(name, event => {
      if (!event.isTrusted) return;
      if (event.pointerType !== "mouse" ||
          event.target.closest?.(${JSON.stringify(cursorNativeTargets)})) {
        clear();
        return;
      }
      pointer = { x: event.clientX, y: event.clientY };
    }, options);
  }
  document.addEventListener("pointerout", event => {
    if (!event.relatedTarget) clear();
  }, options);
  document.addEventListener("pointercancel", clear, options);
  document.addEventListener("dragstart", clear, options);
  document.addEventListener("visibilitychange", clear, options);
  window.addEventListener("blur", clear, options);
  function stop() {
    capture.abort();
    delete window.takeSynteloPointer;
    return pointer;
  }
  const timeout = setTimeout(stop, 3000);
  window.takeSynteloPointer = () => {
    clearTimeout(timeout);
    return stop();
  };
})();`;
