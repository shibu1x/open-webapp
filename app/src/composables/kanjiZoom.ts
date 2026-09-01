// Pure helpers for the Kanji Zoom screen. No UI dependency.

/** CJK ideograph ranges (BMP + SIP), plus the compatibility blocks. */
const KANJI_RE =
  /[㐀-䶿一-鿿豈-﫿\u{20000}-\u{2FA1F}]/u

/** Split a string into display characters, dropping line breaks and spaces. */
export function splitChars(input: string): string[] {
  return Array.from(input).filter((ch) => !/\s/.test(ch))
}

/** True when the single character is a CJK ideograph (kanji). */
export function isKanji(ch: string): boolean {
  return KANJI_RE.test(ch)
}
