// Folds Amharic spelling variants so a search matches however the visitor types a word.
//
// Amharic keeps letters that once stood for different sounds but are now read the same way:
// ሀ ሐ ኀ (h), ሰ ሠ (s), አ ዐ (glottal stop) and ጸ ፀ (ts'). Writers pick between them freely, so the
// same author appears as "ሐዲስ ዓለማየሁ" on a cover and "ሀዲስ አለማየሁ" in a search box. For the h and
// glottal-stop letters, the first and fourth forms (ሀ/ሃ, አ/ኣ) are read the same way too.
//
// Each Ethiopic consonant has its forms in a block of eight code points, so a letter's series is its
// code point with the low three bits cleared and its form is those three bits.

const SERIES_TO = new Map<number, number>([
  [0x1210, 0x1200], // ሐ → ሀ
  [0x1280, 0x1200], // ኀ → ሀ
  [0x1220, 0x1230], // ሠ → ሰ
  [0x12d0, 0x12a0], // ዐ → አ
  [0x1340, 0x1338], // ፀ → ጸ
]);

// Series whose first and fourth forms are read the same way, after the folding above.
const FIRST_IS_FOURTH = new Set([0x1200, 0x12a0]);

const ETHIOPIC_SYLLABLES = { start: 0x1200, end: 0x135a };

// Ethiopic word space, full stop, comma, semicolon, colon, preface colon, question mark and paragraph mark.
const ETHIOPIC_PUNCTUATION = /[፡-፨]/g;

export function foldLetter(letter: string): string {
  const code = letter.codePointAt(0);
  if (code === undefined || code < ETHIOPIC_SYLLABLES.start || code > ETHIOPIC_SYLLABLES.end) {
    return letter;
  }
  const series = SERIES_TO.get(code & ~7) ?? code & ~7;
  let form = code & 7;
  if (FIRST_IS_FOURTH.has(series) && form === 3) {
    form = 0;
  }
  return String.fromCodePoint(series + form);
}

// The text as search compares it: Unicode NFC, Latin letters in lower case, Ethiopic variants folded,
// punctuation of either script read as a space, and runs of spaces collapsed.
export function foldAmharic(text: string): string {
  return Array.from(text.normalize('NFC').toLowerCase(), foldLetter)
    .join('')
    .replace(ETHIOPIC_PUNCTUATION, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function words(text: string): string[] {
  const folded = foldAmharic(text);
  return folded ? folded.split(' ') : [];
}
