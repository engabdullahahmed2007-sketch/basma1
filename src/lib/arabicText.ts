/**
 * Moves Arabic Tanween Fath (U+064B) placed after Alif (U+0627) or Alif Maqsura (U+0649)
 * onto the preceding Arabic letter (e.g. أولًا -> أولًا, شيئًا -> شيئًا).
 */
export function normalizeArabicTanween(text: string): string {
  if (!text) return text;
  return text
    .replace(/([\u0621-\u064A]\u0651?)\u0627\u064B/g, '$1\u064B\u0627')
    .replace(/([\u0621-\u064A]\u0651?)\u0649\u064B/g, '$1\u064B\u0649');
}
