export const cursorCapabilities =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)";
export const cursorNativeTargets =
  "input, textarea, select, option, iframe, video, audio, [contenteditable]:not([contenteditable=false]), :disabled, [draggable=true], [data-cursor-native]";
export const cursorLabelOffset = 18;

export type CursorPosition = { x: number; y: number };
