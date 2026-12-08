"use client";

import { useSyncExternalStore } from "react";

export type Locale = "en" | "ar";
const changeEvent = "syntelo-language";

function storedLocale(): Locale {
  try {
    return localStorage.getItem("syntelo-language") === "ar" ? "ar" : "en";
  } catch {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }
}

function apply(locale: Locale) {
  const root = document.documentElement;
  const direction = locale === "ar" ? "rtl" : "ltr";
  if (root.lang !== locale) root.lang = locale;
  if (root.dir !== direction) root.dir = direction;
}

export function selectLocale(locale: Locale) {
  apply(locale);
  try {
    localStorage.setItem("syntelo-language", locale);
  } catch {
    /* Session selection remains available. */
  }
  window.dispatchEvent(new Event(changeEvent));
}

function subscribe(notify: () => void) {
  function sync() {
    apply(storedLocale());
    notify();
  }
  sync();
  window.addEventListener(changeEvent, sync);
  window.addEventListener("storage", sync);
  return () => {
    window.removeEventListener(changeEvent, sync);
    window.removeEventListener("storage", sync);
  };
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, storedLocale, () => "en");
}
