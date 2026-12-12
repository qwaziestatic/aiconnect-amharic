// Searches the catalog the way an Amharic reader types: spelling variants folded (see ethiopic.ts), the
// prefixes የ (of), በ (by), ለ (for) and ከ (from) read off a word, and a word matched by its start or with a
// suffix after it, so "የበአሉ" finds "በዓሉ", "ፍቅ" finds "ፍቅር" and "ኦሮማዩን" finds "ኦሮማይ".

import { BOOKS } from './catalog.ts';
import type { Book } from './catalog.ts';
import { words } from './ethiopic.ts';

export interface SearchOptions {
  maxPrice?: number;
  inStockOnly?: boolean;
  limit?: number;
}

const PREFIXES = ['የ', 'በ', 'ለ', 'ከ'];

// Words that say nothing about which book is meant, such as "book", "novel", "is there" and "by".
const FILLER = new Set(words('መጽሐፍ መፅሀፍ መጻሕፍት መጽሐፎች ልብ ወለድ አለ አላችሁ አለህ ያለ ስለ እና ወይም ደራሲ ጸሐፊ book books novel by'));

function forms(word: string): string[] {
  const prefix = PREFIXES.find((p) => word.startsWith(p) && word.length > 2);
  return prefix ? [word, word.slice(prefix.length)] : [word];
}

function indexOf(book: Book): string[] {
  return words([book.title, book.author, ...book.genres, book.blurb].join(' '));
}

const INDEX = new Map(BOOKS.map((book) => [book.id, indexOf(book)]));

// The consonant a letter writes, whatever its vowel: an Ethiopic letter's series, any other character itself.
function consonantOf(letter: string): string {
  const code = letter.codePointAt(0) ?? 0;
  return code >= 0x1200 && code <= 0x135a ? String.fromCodePoint(code & ~7) : letter;
}

// Whether the query word holds the book word with a suffix after it. An Amharic suffix changes the vowel of the
// word's last letter, as ፍቅር becomes ፍቅሩን and ኦሮማይ becomes ኦሮማዩን, so the last letter of the book word is
// matched by its consonant alone.
function extends_(queryWord: string, bookWord: string): boolean {
  const letters = Array.from(bookWord);
  const asked = Array.from(queryWord);
  if (letters.length < 2 || asked.length < letters.length) {
    return false;
  }
  const last = letters.length - 1;
  return letters.slice(0, last).every((letter, i) => asked[i] === letter)
    && consonantOf(asked[last]) === consonantOf(letters[last]);
}

// A query word matches a book word that starts with it, as "ፍቅ" finds "ፍቅር", or that it extends with a suffix.
function matches(queryWord: string, bookWords: string[]): boolean {
  return forms(queryWord).some((form) => bookWords.some((bookWord) =>
    bookWord.startsWith(form) || extends_(form, bookWord)));
}

export function searchBooks(query: string, options: SearchOptions = {}): Book[] {
  const asked = words(query).filter((word) => !FILLER.has(word));
  const limit = options.limit ?? 5;
  const allowed = BOOKS.filter((book) =>
    (options.maxPrice === undefined || book.price <= options.maxPrice) && (!options.inStockOnly || book.inStock));
  if (asked.length === 0) {
    return allowed.slice(0, limit);
  }
  return allowed
    .map((book) => ({ book, score: asked.filter((word) => matches(word, INDEX.get(book.id) ?? [])).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ book }) => book);
}

export function findBook(id: string): Book | undefined {
  return BOOKS.find((book) => book.id === id);
}
