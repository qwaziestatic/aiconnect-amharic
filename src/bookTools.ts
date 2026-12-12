// The shop's tools as an AI Connect ToolSource that runs in the page. The catalog ships with the site, so the
// site needs no MCP server and deploys as static files. The visitor's model calls these tools through the SDK's
// conversation loop; a thrown error reaches the model as a tool error it can read and answer around.

import type { ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import type { Book } from './catalog.ts';
import { findBook, searchBooks } from './search.ts';

const TOOLS: ToolDefinition[] = [
  {
    name: 'search_books',
    description: 'Searches the shop\'s Amharic books by title, author, genre or subject. Spelling variants such as '
      + 'ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ and ጸ/ፀ are matched as one letter. Returns up to five books with id, title, author, '
      + 'genres, price in birr and whether each is in stock.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to search for, in Amharic or English. Empty lists books.' },
        maxPrice: { type: 'number', description: 'Highest price in Ethiopian birr.' },
        inStockOnly: { type: 'boolean', description: 'Only books in stock.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_book',
    description: 'Gives one book\'s details, including a short description, by the id search_books returned.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' } },
      required: ['id'],
    },
  },
];

// A model may send a number as a string, such as "500"; anything else that is not a number is refused, since a
// price limit read as nothing would offer books dearer than the visitor asked for.
export function readPrice(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const price = typeof value === 'string' ? Number(value.trim()) : value;
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    throw new Error(`maxPrice must be a number of birr, got ${JSON.stringify(value)}`);
  }
  return price;
}

function summary(book: Book) {
  const { id, title, author, genres, price, inStock } = book;
  return { id, title, author, genres, price, inStock };
}

export const bookTools: ToolSource = {
  async listTools() {
    return TOOLS;
  },
  async callTool(name, args) {
    if (name === 'search_books') {
      const query = typeof args.query === 'string' ? args.query : '';
      const books = searchBooks(query, { maxPrice: readPrice(args.maxPrice), inStockOnly: args.inStockOnly === true });
      return JSON.stringify({ books: books.map(summary) });
    }
    if (name === 'get_book') {
      const book = typeof args.id === 'string' ? findBook(args.id) : undefined;
      if (!book) {
        throw new Error(`No book has the id ${JSON.stringify(args.id)}. Use an id search_books returned.`);
      }
      return JSON.stringify(book);
    }
    throw new Error(`Unknown tool ${name}`);
  },
};
