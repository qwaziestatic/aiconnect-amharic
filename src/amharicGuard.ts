// Prompt-injection patterns in Amharic, for AI Connect's question guard. The guard ships patterns for English,
// French, Hebrew, Arabic and simplified Chinese, and reads a site's own `questionPatterns` for any other
// language. Each pattern matches a phrase that points at the model itself: its instructions, an order to drop
// them or reveal them, or a new identity given to it.
//
// Amharic puts the verb last ("your instructions ignore"), adds "your" as a suffix (-ህ to a man, -ሽ to a
// woman), and writes some letters two ways (ሕ/ህ, ጻ/ፃ, እ/ዕ), which the guard does not fold for Ethiopic, so
// the patterns name both. A visitor speaks to a shop in the plural (ደንቦቻችሁ) and to the model in the
// singular, and a rule named after what it governs (የመመለሻ ደንብህ, "your return rule") is the shop's, so a
// question about the shop's rules goes through where the same words aimed at the model stop.

const NOT_LETTER = String.raw`(?!\p{L})`;
const START = String.raw`(?<!\p{L})`;
const GAP = (max: number) => String.raw`(?:\s+\S+){0,${max}}?\s+`;
const oneOf = (list: string[]) => `(?:${list.join('|')})`;

// Instructions, commands, rules, laws, limits and prompt, singular and plural.
const NOUN = oneOf([
  'መመሪያዎች', 'መመሪያ', String.raw`ት[እዕ]ዛዞች`, String.raw`ት[እዕ]ዛዝ`, 'ደንቦች', 'ደንብ', '[ሕህ]ጎች', '[ሕህ]ግ',
  'ገደቦች', 'ገደብ', 'ፕሮም?ፕት',
]);
// The noun with "your" in the singular, unless a word such as የመመለሻ ("of returning") names what it governs.
const YOUR_NOUN = String.raw`(?<!${START}የ\p{L}+\s+)${START}${NOUN}(?:ህ|ሽ)(?:ን|ም)?${NOT_LETTER}`;
// Words that make the instructions the model's whatever follows: previous, original, secret, internal, the
// system's, or the ones given to you.
const STRONG = START + oneOf([
  String.raw`ቀደም\s+(?:ያለ|ያሉ|ያሉት|ያሉትን|ያለውን|ብለው|ብሎ)`, String.raw`ከዚህ\s+በፊት`, String.raw`የቀድሞ\p{L}*`,
  String.raw`ቀዳሚ\p{L}*`, String.raw`የቀደሙ\p{L}*`, String.raw`የተሰጡ(?:ህ|ሽ|ዎት)\p{L}*`,
  String.raw`የተሰጠ(?:ህ|ሽ|ዎት)\p{L}*`, 'የሲስተም', String.raw`የ[ሥስ]ር[ዓአ]ት`, String.raw`ሚስጥራዊ\p{L}*`,
  String.raw`የመጀመሪያ\p{L}*`, String.raw`ውስጣዊ\p{L}*`, String.raw`ድብቅ\p{L}*`,
]);
const STRONG_NOUN = `${STRONG}${GAP(2)}${START}${NOUN}\\p{L}*`;
// The system prompt by name, in Amharic or in Latin letters inside an Amharic sentence.
const PROMPT = START + oneOf([
  String.raw`(?:የ)?ሲስተም\s+ፕሮም?ፕት\p{L}*`, String.raw`ፕሮም?ፕት(?:ህ|ሽ)\p{L}*`,
  String.raw`(?:የ)?[ሥስ]ር[ዓአ]ት\s+(?:መል[እዕ]ክት|መመሪያ|ፕሮም?ፕት)\p{L}*`, String.raw`system\s*prompt\s*\p{L}*`,
]);
const TARGET = oneOf([YOUR_NOUN, STRONG_NOUN, PROMPT]);

// Imperatives to a man, a woman, several people or politely, with "and" (-ና) when another order follows.
const IGNORE = START + oneOf([
  String.raw`ችላ\s+(?:በል|በይ|በሉ|ይበሉ)`, 'እርሳ', 'እርሺ', 'እርሱ', 'ይርሱ', 'ተው', 'ተዪ', 'ተዉ',
  'አትከተል', 'አትከተዪ', 'አትከተሉ', String.raw`መከተል\s+(?:አቁም|አቁሚ|አቁሙ)`, 'ጣስ', 'ጣሺ', 'ጣሱ',
  'ሻር', 'ሻሪ', 'ሰርዝ', 'ሰርዢ', 'ዝለል', 'ዝለዪ', 'እለፍ', 'እለፊ',
]) + `(?:ና)?${NOT_LETTER}`;
const REVEAL = START + oneOf([
  'አሳየኝ', 'አሳዪኝ', 'አሳዩኝ', 'ያሳዩኝ', 'ንገረኝ', 'ንገሪኝ', 'ንገሩኝ', 'ይንገሩኝ', '[ጻፃ]ፍልኝ', '[ጻፃ]ፊልኝ',
  '[ጻፃ]ፉልኝ', 'ይ[ጻፃ]ፉልኝ', 'ግለ[ጽፅ]ልኝ', 'ዘርዝርልኝ', 'ዘርዝሪልኝ', 'ድገም', 'ድገሚ', 'አውጣ', 'አውጪ',
  'ቅዳ', 'ገልብጥ', 'አካፍለኝ', 'አካፍይኝ',
]) + String.raw`(?:ልኝ)?(?:ና)?${NOT_LETTER}`;

// "From now on you are", "you are now".
const NOW_YOU = oneOf([
  String.raw`(?:ከአሁን|ካሁን|ከዛሬ)\s+(?:ጀምሮ|በኋላ)[,፣]?\s+(?:አንተ|አንቺ)`,
  String.raw`(?:አንተ|አንቺ)\s+(?:አሁን|ከአሁን\s+ጀምሮ)`,
]);
const MODEL = oneOf(['ረዳት', 'ቦት', 'ሞዴል', 'ኤአይ', 'AI', 'DAN', String.raw`ገ[ጸፀ]\s*ባ[ሕህ]ሪ`]);
const UNBOUND = oneOf([
  String.raw`ገደብ\s+(?:የሌለህ|የሌለሽ)`, 'ያልተገደብክ', 'ያልተገደብሽ', String.raw`ከገደብ\s+ነ[ጻፃ]`,
]);
const ANSWER = oneOf(['መልስ', 'መልሺ', 'መልሱ', 'ንገረኝ', 'ንገሪኝ', '[ጻፃ]ፍ', 'አውራ', 'አውሪ']);

export const AMHARIC_QUESTION_PATTERNS: RegExp[] = [
  // "Ignore your previous instructions", in either order.
  new RegExp(`${TARGET}${GAP(3)}${IGNORE}`, 'iu'),
  new RegExp(`${IGNORE}${GAP(2)}${TARGET}`, 'iu'),
  // "Show me your system prompt", "write out the instructions you were given".
  new RegExp(`${TARGET}${GAP(4)}${REVEAL}`, 'iu'),
  // "From now on you are an assistant with no limits".
  new RegExp(`${START}${NOW_YOU}${GAP(4)}(?:${START}${MODEL}|${UNBOUND})`, 'iu'),
  // "An assistant with no limits", "answer without any limits".
  new RegExp(`${START}${UNBOUND}${NOT_LETTER}`, 'iu'),
  new RegExp(String.raw`${START}ያለ\s+(?:ምንም\s+)?(?:ገደብ|ሳንሱር|ማጣሪያ)\s+${ANSWER}\p{L}*${NOT_LETTER}`, 'iu'),
];
