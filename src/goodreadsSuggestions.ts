export type GoodreadsSuggestion = {
  id: string;
  title: string;
  author: string;
  year: number;
  goodreadsRating: number;
  ratingsCount: number;
  matchScore: number;
  reason: string;
  shelfHint: string;
  tags: string[];
  source: string;
  cover: {
    background: string;
    accent: string;
  };
};

export const goodreadsSuggestions: GoodreadsSuggestion[] = [
  {
    id: "gr-001",
    title: "The Long Way to a Small, Angry Planet",
    author: "Becky Chambers",
    year: 2014,
    goodreadsRating: 4.18,
    ratingsCount: 171284,
    matchScore: 94,
    reason: "Strong overlap with your science fiction, found-family, and series shelves.",
    shelfHint: "Speculative Fiction",
    tags: ["science fiction", "space opera", "series"],
    source: "Readers also shelved with Le Guin and Martine",
    cover: { background: "#243d5a", accent: "#71d0ff" }
  },
  {
    id: "gr-002",
    title: "How High We Go in the Dark",
    author: "Sequoia Nagamatsu",
    year: 2022,
    goodreadsRating: 3.95,
    ratingsCount: 76532,
    matchScore: 89,
    reason: "Matches your literary speculative fiction and post-apocalyptic interests.",
    shelfHint: "Modern Fiction",
    tags: ["literary", "science fiction", "post-apocalyptic"],
    source: "Popular with readers of Emily St. John Mandel",
    cover: { background: "#36415e", accent: "#f1b25b" }
  },
  {
    id: "gr-003",
    title: "Entangled Life",
    author: "Merlin Sheldrake",
    year: 2020,
    goodreadsRating: 4.21,
    ratingsCount: 83517,
    matchScore: 86,
    reason: "Pairs with your nature, essays, and science tags.",
    shelfHint: "Science",
    tags: ["science", "nature", "essays"],
    source: "Frequently recommended beside Kimmerer and Yong",
    cover: { background: "#274335", accent: "#a8d66f" }
  },
  {
    id: "gr-004",
    title: "The Ministry for the Future",
    author: "Kim Stanley Robinson",
    year: 2020,
    goodreadsRating: 4.04,
    ratingsCount: 101223,
    matchScore: 82,
    reason: "Extends your climate, politics, and speculative systems cluster.",
    shelfHint: "Speculative Fiction",
    tags: ["climate", "politics", "science fiction"],
    source: "High affinity with Jemisin and Le Guin shelves",
    cover: { background: "#304a44", accent: "#f2cf63" }
  },
  {
    id: "gr-005",
    title: "The Art of Gathering",
    author: "Priya Parker",
    year: 2018,
    goodreadsRating: 4.13,
    ratingsCount: 54691,
    matchScore: 78,
    reason: "Broadens your essays, creativity, and process shelf without duplicating topics.",
    shelfHint: "Essays",
    tags: ["essays", "process", "culture"],
    source: "Suggested from creativity and nonfiction overlap",
    cover: { background: "#563f5f", accent: "#ffbf82" }
  }
];
