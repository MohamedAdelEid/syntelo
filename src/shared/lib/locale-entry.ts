/**
 * Runs while the document is parsed, so a saved Arabic selection gets its
 * direction and typeface before first paint instead of mirroring at hydration.
 * The key matches the locale store in `locale.ts`.
 */
export const applyEntryLocale = `try{if(localStorage.getItem("syntelo-language")==="ar"){var r=document.documentElement;r.lang="ar";r.dir="rtl"}}catch(e){}`;
