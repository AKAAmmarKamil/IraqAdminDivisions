// A port of SearchNormalizer.cs. conformance/core.json checks that both give the same search results.

const ARABIC = /[\u0600-\u06FF]/;
const DIACRITIC_OR_TATWEEL = /[\u0640\u064B-\u065F\u0670]/g;
// .NET's char.IsWhiteSpace. JavaScript's \s and trim() differ from it: they miss U+0085 and add U+FEFF.
const SPACE = '\\t-\\r \\u0085\\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000';
const SPACE_CHARACTER = new RegExp(`[${SPACE}]`);
const SPACE_RUN = new RegExp(`[${SPACE}]+`, 'g');
const IGNORED_IN_LATIN = new RegExp(`[-'\\u2018\\u2019\`${SPACE}]`, 'g');
const CAPITAL_DOTTED_I = '\u0130';
const LATIN_ARTICLE = /^(?:al[- ]|el-)/i;
const ARABIC_ARTICLE = '\u0627\u0644';
const MINIMUM_LENGTH_AFTER_ARTICLE = 2;

const LETTERS: Readonly<Record<string, string>> = {
  '\u0623': '\u0627', '\u0625': '\u0627', '\u0622': '\u0627', // hamza and madda forms of alef
  '\u0629': '\u0647', '\u06D5': '\u0647', // teh marbuta, Kurdish ae -> heh
  '\u0649': '\u064A', '\u0626': '\u064A', '\u06CC': '\u064A', // alef maksura, yeh hamza, Farsi yeh -> yeh
  '\u0624': '\u0648', // waw hamza -> waw
  '\u06A9': '\u0643', // keheh -> kaf
};
const MAPPED_LETTERS = new RegExp(`[${Object.keys(LETTERS).join('')}]`, 'g');

export function normalize(text: string): string {
  return ARABIC.test(text) ? normalizeArabic(text) : normalizeLatin(text);
}

/** A loop, not a regular expression: an end-anchored one is quadratic on a long run of spaces. */
export function trim(text: string): string {
  let start = 0;
  let end = text.length;
  while (start < end && SPACE_CHARACTER.test(text[start]!)) {
    start++;
  }

  while (end > start && SPACE_CHARACTER.test(text[end - 1]!)) {
    end--;
  }

  return text.slice(start, end);
}

function normalizeArabic(text: string): string {
  const folded = trim(text
    .replace(DIACRITIC_OR_TATWEEL, '')
    .replace(MAPPED_LETTERS, (letter) => LETTERS[letter] ?? letter)
    .replace(SPACE_RUN, ' '));
  const hasArticle = folded.startsWith(ARABIC_ARTICLE)
    && folded.length >= ARABIC_ARTICLE.length + MINIMUM_LENGTH_AFTER_ARTICLE;
  return hasArticle ? folded.slice(ARABIC_ARTICLE.length) : folded;
}

function normalizeLatin(text: string): string {
  const stripped = trim(text).replace(LATIN_ARTICLE, '').replace(IGNORED_IN_LATIN, '');
  // .NET keeps U+0130 as it is; toLowerCase() would turn it into two characters.
  return stripped.split(CAPITAL_DOTTED_I).map((part) => part.toLowerCase()).join(CAPITAL_DOTTED_I);
}
