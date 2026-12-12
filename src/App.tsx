// The shop page: the catalog with a search box that folds Amharic spellings, and the AI Connect chat that answers
// on the visitor's own AI account, with the shop's tools, the Amharic guard patterns and the Amharic copy.

import { useMemo, useState } from 'react';
import { AiChatPopup } from '@tensorpass/aiconnect-react';
import { AMHARIC_QUESTION_PATTERNS } from './amharicGuard.ts';
import { bookTools } from './bookTools.ts';
import { searchBooks } from './search.ts';

const SYSTEM = [
  'You are the assistant of ጥበብ መጻሕፍት (Tibeb Books), a demo bookshop of Amharic books.',
  'Answer in Amharic unless the visitor writes in another language.',
  'Before you recommend or describe a book, call search_books, and name only books it returned, with the price in',
  'birr and whether it is in stock. Call get_book for a book\'s description. When nothing matches, say so and',
  'suggest a nearby genre from the catalog. Prices and stock are invented for this demo.',
].join(' ');

const SUGGESTIONS = [
  'የበዓሉ ግርማ መጻሕፍት አላችሁ?',
  'ከ500 ብር በታች የፍቅር ልብ ወለድ ጠቁሙኝ',
  'በክምችት ያለ ልብ አንጠልጣይ መጽሐፍ እፈልጋለሁ',
];

const TOOL_LABELS = { search_books: 'ካታሎጉን በመፈለግ ላይ', get_book: 'የመጽሐፉን ዝርዝር በማንበብ ላይ' };

const GUARDS = {
  scope: 'the Amharic books of this shop',
  questionPatterns: AMHARIC_QUESTION_PATTERNS,
};

const birr = new Intl.NumberFormat('am-ET');

export function App() {
  const [query, setQuery] = useState('');
  const books = useMemo(() => searchBooks(query, { limit: 100 }), [query]);

  return (
    <>
      <header className="shop-header">
        <h1>ጥበብ መጻሕፍት</h1>
        <p>የአማርኛ መጻሕፍት — በራስዎ ኤአይ የሚመልስ ረዳት ያለው መደብር</p>
      </header>

      <main>
        <label className="search">
          <span>ካታሎጉን ይፈልጉ</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ለምሳሌ፦ ሀዲስ አለማየሁ"
          />
        </label>
        <p className="hint">
          «ሀዲስ» ብለው ቢጽፉም «ሐዲስ» ይገኛል፤ ሀ/ሐ/ኀ፣ ሰ/ሠ፣ አ/ዐ እና ጸ/ፀ እንደ አንድ ፊደል ይነበባሉ።
        </p>

        <ul className="books">
          {books.map((book) => (
            <li key={book.id} className="book">
              <h2>{book.title}</h2>
              <p className="author">{book.author}</p>
              <p className="genres">{book.genres.join(' · ')}</p>
              <p className="blurb">{book.blurb}</p>
              <p className="price">
                {birr.format(book.price)} ብር
                <span className={book.inStock ? 'stock in' : 'stock out'}>
                  {book.inStock ? 'በክምችት አለ' : 'ተሽጦ አልቋል'}
                </span>
              </p>
            </li>
          ))}
        </ul>
        {books.length === 0 ? <p className="empty">ምንም መጽሐፍ አልተገኘም።</p> : null}
      </main>

      <footer className="shop-footer">
        <p>ይህ የማሳያ ድረ ገጽ ነው፤ ዋጋዎቹና ክምችቱ ምናባዊ ናቸው።</p>
        <p>
          Built on <a href="https://github.com/tensorpass/aiconnect">AI Connect</a>.{' '}
          <a href="https://github.com/qwaziestatic/aiconnect-amharic">Source on GitHub</a>
        </p>
      </footer>

      <AiChatPopup
        system={SYSTEM}
        tools={bookTools}
        guards={GUARDS}
        suggestions={SUGGESTIONS}
        toolLabels={TOOL_LABELS}
        intro="የትኛውን መጽሐፍ ይፈልጋሉ?"
        credit
      />
    </>
  );
}
