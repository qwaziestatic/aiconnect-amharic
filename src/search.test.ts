import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readPrice } from './bookTools.ts';
import { bookTools } from './bookTools.ts';
import { foldAmharic } from './ethiopic.ts';
import { searchBooks } from './search.ts';

const ids = (query: string, options = {}) => searchBooks(query, options).map((book) => book.id);

test('spelling variants fold to one letter', () => {
  assert.equal(foldAmharic('ሐዲስ ዓለማየሁ'), foldAmharic('ሀዲስ አለማየሁ'));
  assert.equal(foldAmharic('ሃዲስ'), foldAmharic('ሐዲስ'));
  assert.equal(foldAmharic('ሠላም'), foldAmharic('ሰላም'));
  assert.equal(foldAmharic('ፀሐይ'), foldAmharic('ጸሀይ'));
  assert.equal(foldAmharic('ማኅበራዊ'), foldAmharic('ማህበራዊ'));
});

test('folding keeps letters that are read differently apart', () => {
  assert.notEqual(foldAmharic('ሰ'), foldAmharic('ሸ'));
  assert.notEqual(foldAmharic('ለ'), foldAmharic('ላ'));
  assert.notEqual(foldAmharic('ሀ'), foldAmharic('ሁ'));
});

test('Ethiopic punctuation reads as a space', () => {
  assert.equal(foldAmharic('ኦሮማይ።ሰመመን፣ትኩሳት'), 'ኦሮማይ ሰመመን ትኩሳት');
});

test('an author typed with the everyday spelling finds the cover spelling', () => {
  // Both words match Haddis Alemayehu; Alemayehu Wase shares one, so his book ranks after.
  assert.deepEqual(ids('ሀዲስ አለማየሁ'), ['fikir-eske-mekabir', 'emegua']);
  assert.deepEqual(ids('አለማየሁ ዋሴ'), ['emegua', 'fikir-eske-mekabir']);
});

test('the prefix የ and a suffix after the last letter still match', () => {
  assert.deepEqual(new Set(ids('የበአሉ ግርማ')), new Set(['oromay', 'kadmas-bashager', 'yekey-kokeb-tiri']));
  assert.deepEqual(ids('ኦሮማዩን'), ['oromay']);
  assert.ok(ids('ፍቅሩን').includes('fikir-eske-mekabir'));
});

test('filler words such as "book" do not match every book', () => {
  assert.deepEqual(ids('የሰመመን መጽሐፍ'), ['sememen']);
});

test('price and stock filters', () => {
  assert.ok(searchBooks('', { maxPrice: 450 }).every((book) => book.price <= 450));
  assert.ok(!ids('ልብ አንጠልጣይ', { inStockOnly: true }).includes('emegua'));
});

test('a price limit reads a number or a numeric string and refuses anything else', () => {
  assert.equal(readPrice(500), 500);
  assert.equal(readPrice(' 500 '), 500);
  assert.equal(readPrice(undefined), undefined);
  assert.throws(() => readPrice('cheap'), /maxPrice/);
  assert.throws(() => readPrice(-1), /maxPrice/);
});

test('the tools answer as JSON and refuse an unknown book', async () => {
  const listed = await bookTools.listTools();
  assert.deepEqual(listed.map((tool) => tool.name), ['search_books', 'get_book']);
  const found = JSON.parse(String(await bookTools.callTool('search_books', { query: 'ዴርቶጋዳ', maxPrice: '700' })));
  assert.equal(found.books[0].id, 'dertogada');
  await assert.rejects(bookTools.callTool('get_book', { id: 'nope' }), /No book has the id/);
});
