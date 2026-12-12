// The demo shop's catalog: well-known Amharic novels with invented prices and stock. The spellings follow
// the covers (ሐዲስ ዓለማየሁ, ስብሐት, ማኅበራዊ), so a visitor who types the everyday spellings shows why the
// search folds them.

export interface Book {
  id: string;
  title: string;
  author: string;
  genres: string[];
  blurb: string;
  // Price in Ethiopian birr.
  price: number;
  inStock: boolean;
}

export const BOOKS: Book[] = [
  {
    id: 'fikir-eske-mekabir',
    title: 'ፍቅር እስከ መቃብር',
    author: 'ሐዲስ ዓለማየሁ',
    genres: ['ፍቅር', 'ክላሲክ', 'ታሪካዊ'],
    blurb: 'የበዛብህና የሰብለ ወንጌል የፍቅር ታሪክ፤ በጎጃም ገጠር የተቀመጠ የአማርኛ ሥነ ጽሑፍ ክላሲክ።',
    price: 850,
    inStock: true,
  },
  {
    id: 'oromay',
    title: 'ኦሮማይ',
    author: 'በዓሉ ግርማ',
    genres: ['ፖለቲካ', 'ክላሲክ'],
    blurb: 'በደርግ ዘመን በአስመራ የተቀመጠ ፖለቲካዊ ልብ ወለድ።',
    price: 600,
    inStock: true,
  },
  {
    id: 'kadmas-bashager',
    title: 'ከአድማስ ባሻገር',
    author: 'በዓሉ ግርማ',
    genres: ['ማኅበራዊ', 'ክላሲክ'],
    blurb: 'የአዲስ አበባ ወጣቶች፣ ጥበብና የማንነት ጥያቄ።',
    price: 550,
    inStock: false,
  },
  {
    id: 'yekey-kokeb-tiri',
    title: 'የቀይ ኮከብ ጥሪ',
    author: 'በዓሉ ግርማ',
    genres: ['ፖለቲካ'],
    blurb: 'የበዓሉ ግርማ ፖለቲካዊ ልብ ወለድ።',
    price: 500,
    inStock: true,
  },
  {
    id: 'alwelledim',
    title: 'አልወለድም',
    author: 'አቤ ጉበኛ',
    genres: ['ማኅበራዊ', 'ፖለቲካ', 'ክላሲክ'],
    blurb: 'ማኅበራዊ ትችት ያዘለ የአቤ ጉበኛ ልብ ወለድ።',
    price: 450,
    inStock: true,
  },
  {
    id: 'adefris',
    title: 'አደፍርስ',
    author: 'ዳኛቸው ወርቁ',
    genres: ['ማኅበራዊ', 'ክላሲክ'],
    blurb: 'የዘመናዊ የአማርኛ ልብ ወለድ ምሰሶ ከሆኑት አንዱ።',
    price: 520,
    inStock: true,
  },
  {
    id: 'tikusat',
    title: 'ትኩሳት',
    author: 'ስብሐት ገብረእግዚአብሔር',
    genres: ['ማኅበራዊ'],
    blurb: 'የስብሐት ገብረእግዚአብሔር ዝነኛ ልብ ወለድ።',
    price: 480,
    inStock: true,
  },
  {
    id: 'sememen',
    title: 'ሰመመን',
    author: 'ሲሳይ ንጉሱ',
    genres: ['ፍቅር', 'ማኅበራዊ'],
    blurb: 'የዩኒቨርሲቲ ተማሪዎች ሕይወትና ፍቅር።',
    price: 400,
    inStock: true,
  },
  {
    id: 'dertogada',
    title: 'ዴርቶጋዳ',
    author: 'ይስማዕከ ወርቁ',
    genres: ['ልብ አንጠልጣይ', 'ጀብዱ'],
    blurb: 'ምስጢርና ጀብዱ የተሞላ ልብ አንጠልጣይ ልብ ወለድ።',
    price: 650,
    inStock: true,
  },
  {
    id: 'emegua',
    title: 'እመጓ',
    author: 'ዓለማየሁ ዋሴ',
    genres: ['ልብ አንጠልጣይ', 'ጀብዱ'],
    blurb: 'ምስጢርና ጀብዱ ያለበት ልብ አንጠልጣይ ታሪክ።',
    price: 620,
    inStock: false,
  },
];
