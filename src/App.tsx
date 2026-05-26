import { useMemo, useState } from "react";
import {
  Archive,
  BookMarked,
  BookOpenCheck,
  BookPlus,
  Bookmark,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Filter,
  Handshake,
  Heart,
  Home,
  Import,
  Library,
  ListChecks,
  MapPin,
  MoreHorizontal,
  PanelRightOpen,
  Plus,
  RefreshCw,
  ScanLine,
  Search,
  Settings,
  Sparkles,
  Star,
  Tags,
  Upload,
  UserRound,
  UsersRound,
  X
} from "lucide-react";
import { Book, books } from "./data";
import { GoodreadsSuggestion, goodreadsSuggestions } from "./goodreadsSuggestions";

type CountRow = {
  label: string;
  value: number;
  color: string;
};

const navigation = [
  { label: "Dashboard", icon: Home },
  { label: "Catalog", icon: Library },
  { label: "Authors", icon: UsersRound },
  { label: "Shelves", icon: Archive },
  { label: "Loans", icon: Handshake },
  { label: "Wishlist", icon: Heart },
  { label: "Settings", icon: Settings }
] as const;

type View = (typeof navigation)[number]["label"];

const quickFilters = ["All", "Reading", "Unread", "Read", "Loaned", "Wishlist"];

const shelfCapacities: Record<string, number> = {
  "Speculative Fiction": 7,
  "Modern Fiction": 6,
  Essays: 6,
  History: 4,
  Science: 4,
  Technical: 5,
  Biography: 4,
  Horror: 4,
  Creativity: 4
};

type ShelfSummary = {
  name: string;
  books: Book[];
  count: number;
  capacity: number;
  utilization: number;
  read: number;
  unread: number;
  active: number;
  wishlist: number;
  borrowed: number;
  pages: number;
  formats: { label: string; value: number }[];
  tags: { label: string; value: number }[];
  locations: string[];
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

function countBy<T extends string>(items: T[]): Record<T, number> {
  return items.reduce(
    (acc, item) => {
      acc[item] = (acc[item] ?? 0) + 1;
      return acc;
    },
    {} as Record<T, number>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${date}T12:00:00`));
}

function Rating({ value }: { value: number | null }) {
  if (!value) {
    return <span className="muted">Not rated</span>;
  }

  return (
    <span className="rating" aria-label={`${value} stars`}>
      <Star size={14} fill="currentColor" />
      {value.toFixed(value % 1 ? 1 : 0)}
    </span>
  );
}

function BookCover({ book, small = false }: { book: Book; small?: boolean }) {
  const initials = book.title
    .split(" ")
    .filter((word) => !["the", "a", "an", "of", "and"].includes(word.toLowerCase()))
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <div
      className={small ? "book-cover book-cover-small" : "book-cover"}
      style={{
        background: `linear-gradient(145deg, ${book.cover.background}, #111827)`,
        color: book.cover.accent
      }}
      aria-hidden="true"
    >
      <span>{initials}</span>
      <i style={{ background: book.cover.accent }} />
    </div>
  );
}

function SuggestionCover({ suggestion }: { suggestion: GoodreadsSuggestion }) {
  const initials = suggestion.title
    .split(" ")
    .filter((word) => !["the", "a", "an", "of", "and"].includes(word.toLowerCase()))
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <div
      className="suggestion-cover"
      style={{
        background: `linear-gradient(145deg, ${suggestion.cover.background}, #111827)`,
        color: suggestion.cover.accent
      }}
      aria-hidden="true"
    >
      <span>{initials}</span>
      <i style={{ background: suggestion.cover.accent }} />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  accent
}: {
  icon: typeof Library;
  label: string;
  value: string;
  subtext: string;
  accent: string;
}) {
  return (
    <article className="stat-card">
      <div className="stat-icon" style={{ color: accent }}>
        <Icon size={18} />
      </div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{subtext}</span>
      </div>
    </article>
  );
}

function DistributionBar({ rows }: { rows: CountRow[] }) {
  const visibleRows = rows.filter((row) => row.value > 0);
  const total = visibleRows.reduce((sum, row) => sum + row.value, 0);

  if (total === 0) {
    return null;
  }

  return (
    <div className="distribution">
      <div className="stacked-bar" aria-label="Collection distribution">
        {visibleRows.map((row) => (
          <span
            key={row.label}
            style={{
              width: `${(row.value / total) * 100}%`,
              background: row.color
            }}
          />
        ))}
      </div>
      <div className="legend-grid">
        {visibleRows.map((row) => (
          <div key={row.label} className="legend-item">
            <i style={{ background: row.color }} />
            <span>{row.label}</span>
            <strong>{row.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function HorizontalMeter({ label, value, max, detail }: { label: string; value: number; max: number; detail: string }) {
  return (
    <div className="meter-row">
      <div>
        <span>{label}</span>
        <strong>{detail}</strong>
      </div>
      <div className="meter-track">
        <span style={{ width: `${Math.max(6, (value / max) * 100)}%` }} />
      </div>
    </div>
  );
}

function MetadataLine({ icon: Icon, label, value }: { icon: typeof Library; label: string; value: string }) {
  return (
    <div className="metadata-line">
      <Icon size={16} />
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function GoodreadsSuggestionsPanel({
  suggestions,
  savedIds,
  onSave,
  onDismiss,
  onRefresh,
  lastSync
}: {
  suggestions: GoodreadsSuggestion[];
  savedIds: string[];
  onSave: (id: string) => void;
  onDismiss: (id: string) => void;
  onRefresh: () => void;
  lastSync: string;
}) {
  return (
    <section className="panel goodreads-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Goodreads</p>
          <h2>Suggestions to pull into your library</h2>
        </div>
        <div className="panel-actions">
          <span className="sync-badge">Synced {lastSync}</span>
          <button className="ghost-button tight" onClick={onRefresh}>
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="goodreads-sync-strip">
        <div>
          <ExternalLink size={17} />
          <span>Import-ready feed</span>
        </div>
        <strong>{suggestions.length} matches</strong>
      </div>

      {suggestions.length > 0 ? (
        <div className="goodreads-suggestion-grid">
          {suggestions.map((suggestion) => {
            const saved = savedIds.includes(suggestion.id);

            return (
              <article key={suggestion.id} className="suggestion-card">
                <SuggestionCover suggestion={suggestion} />
                <div className="suggestion-main">
                  <div className="suggestion-title-row">
                    <div>
                      <strong>{suggestion.title}</strong>
                      <span>{suggestion.author} · {suggestion.year}</span>
                    </div>
                    <b>{suggestion.matchScore}%</b>
                  </div>
                  <p>{suggestion.reason}</p>
                  <div className="suggestion-tags">
                    {suggestion.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="suggestion-meta">
                    <span>
                      <Star size={14} fill="currentColor" />
                      {suggestion.goodreadsRating.toFixed(2)}
                    </span>
                    <span>{suggestion.ratingsCount.toLocaleString()} ratings</span>
                    <span>{suggestion.shelfHint}</span>
                  </div>
                  <small>{suggestion.source}</small>
                </div>
                <div className="suggestion-actions">
                  <button className={saved ? "primary-button suggestion-saved" : "ghost-button"} onClick={() => onSave(suggestion.id)}>
                    <Plus size={16} />
                    {saved ? "Saved" : "Wishlist"}
                  </button>
                  <button className="icon-button" aria-label={`Hide ${suggestion.title}`} onClick={() => onDismiss(suggestion.id)}>
                    <X size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-suggestions">
          <Sparkles size={22} />
          <strong>No new suggestions in this sync</strong>
          <span>Refresh later or import a new Goodreads export.</span>
        </div>
      )}
    </section>
  );
}

function buildShelfSummaries(items: Book[]): ShelfSummary[] {
  const shelfNames = [...new Set(items.map((book) => book.shelf))].sort();

  return shelfNames
    .map((name) => {
      const shelfBooks = items.filter((book) => book.shelf === name);
      const capacity = shelfCapacities[name] ?? Math.max(6, shelfBooks.length + 2);
      const formatRows = Object.entries(countBy(shelfBooks.map((book) => book.format)))
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
      const tagRows = Object.entries(countBy(shelfBooks.flatMap((book) => book.tags)))
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
        .slice(0, 5);

      return {
        name,
        books: shelfBooks.sort((a, b) => a.author.localeCompare(b.author) || a.year - b.year),
        count: shelfBooks.length,
        capacity,
        utilization: Math.round((shelfBooks.length / capacity) * 100),
        read: shelfBooks.filter((book) => book.status === "Read").length,
        unread: shelfBooks.filter((book) => book.status === "Unread").length,
        active: shelfBooks.filter((book) => book.status === "Reading" || book.status === "Reference").length,
        wishlist: shelfBooks.filter((book) => book.ownership === "Wishlist").length,
        borrowed: shelfBooks.filter((book) => book.ownership === "Borrowed").length,
        pages: shelfBooks.reduce((sum, book) => sum + book.pages, 0),
        formats: formatRows,
        tags: tagRows,
        locations: [...new Set(shelfBooks.map((book) => book.location))].sort()
      };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function locationZone(name: string, detail: string, matcher: (book: Book) => boolean) {
  const zoneBooks = books.filter(matcher);
  return {
    name,
    detail,
    count: zoneBooks.length,
    shelves: [...new Set(zoneBooks.map((book) => book.shelf))].sort()
  };
}

function ShelfCard({
  shelf,
  selected,
  onSelect
}: {
  shelf: ShelfSummary;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button className={selected ? "shelf-card selected" : "shelf-card"} onClick={onSelect}>
      <div className="shelf-card-header">
        <div>
          <strong>{shelf.name}</strong>
          <span>{shelf.count} of {shelf.capacity} slots used</span>
        </div>
        <b>{shelf.utilization}%</b>
      </div>

      <div className="shelf-spines" aria-hidden="true">
        {shelf.books.slice(0, 10).map((book) => (
          <i key={book.id} style={{ background: book.cover.background, borderColor: book.cover.accent }} />
        ))}
      </div>

      <div className="shelf-card-meter">
        <span style={{ width: `${Math.min(100, shelf.utilization)}%` }} />
      </div>

      <div className="shelf-card-meta">
        <span>{shelf.read} read</span>
        <span>{shelf.unread} unread</span>
        <span>{shelf.active} active</span>
      </div>
    </button>
  );
}

function ShelfBookRow({ book, onSelect }: { book: Book; onSelect: () => void }) {
  return (
    <button className="shelf-book-row" onClick={onSelect}>
      <BookCover book={book} small />
      <span>
        <strong>{book.title}</strong>
        <small>{book.author} · {book.year} · {book.format}</small>
      </span>
      <span className={`status-pill status-${book.status.toLowerCase()}`}>{book.status}</span>
    </button>
  );
}

function ShelvesView({
  shelves,
  selectedShelf,
  onSelectShelf,
  onSelectBook
}: {
  shelves: ShelfSummary[];
  selectedShelf: ShelfSummary;
  onSelectShelf: (shelf: string) => void;
  onSelectBook: (bookId: string) => void;
}) {
  const totalCapacity = shelves.reduce((sum, shelf) => sum + shelf.capacity, 0);
  const totalStored = shelves.reduce((sum, shelf) => sum + shelf.count, 0);
  const highUtilization = shelves.filter((shelf) => shelf.utilization >= 75).length;
  const temporaryBooks = books.filter((book) => ["Nightstand", "Desk cart", "Loaned out"].some((location) => book.location.includes(location)));
  const locationZones = [
    locationZone("Living room", "Primary wall shelves A and B", (book) => book.location.includes("Living room")),
    locationZone("Office", "Display stack, technical, and science", (book) => book.location.includes("Office")),
    locationZone("Digital", "eBook and audiobook libraries", (book) => book.location.includes("Digital") || book.location.includes("Audio")),
    locationZone("Temporary", "Nightstand, desk cart, and loans", (book) => temporaryBooks.some((item) => item.id === book.id))
  ];
  const selectedStatusRows: CountRow[] = [
    { label: "Read", value: selectedShelf.read, color: "#1bbf89" },
    { label: "Active", value: selectedShelf.active, color: "#3f8cff" },
    { label: "Unread", value: selectedShelf.unread, color: "#f4aa41" },
    { label: "Wishlist", value: selectedShelf.wishlist, color: "#d36df2" },
    { label: "Borrowed", value: selectedShelf.borrowed, color: "#ef6f6c" }
  ];

  return (
    <div className="shelves-view">
      <section className="shelf-stats-grid" aria-label="Shelf summary stats">
        <StatCard icon={Archive} label="Shelves" value={`${shelves.length}`} subtext={`${totalStored} books assigned`} accent="#3f8cff" />
        <StatCard icon={Library} label="Capacity used" value={`${Math.round((totalStored / totalCapacity) * 100)}%`} subtext={`${totalStored} of ${totalCapacity} planned slots`} accent="#1bbf89" />
        <StatCard icon={BookOpenCheck} label="Needs shelving" value={`${temporaryBooks.length}`} subtext="Nightstand, cart, or loaned out" accent="#f4aa41" />
        <StatCard icon={Bookmark} label="Near capacity" value={`${highUtilization}`} subtext="Shelves at 75% or more" accent="#d36df2" />
      </section>

      <section className="panel location-map-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Locations</p>
            <h2>Where the collection lives</h2>
          </div>
          <button className="ghost-button tight">
            <MapPin size={16} />
            Edit zones
          </button>
        </div>
        <div className="location-zone-grid">
          {locationZones.map((zone) => (
            <article key={zone.name} className="location-zone">
              <div>
                <MapPin size={17} />
                <strong>{zone.name}</strong>
              </div>
              <p>{zone.detail}</p>
              <span>{zone.count} books · {zone.shelves.length} shelves</span>
            </article>
          ))}
        </div>
      </section>

      <div className="shelves-workspace-grid">
        <section className="panel shelf-browser-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Shelf browser</p>
              <h2>Capacity, contents, and reading mix</h2>
            </div>
            <button className="ghost-button tight">
              <Filter size={16} />
              Sort
            </button>
          </div>
          <div className="shelf-card-grid">
            {shelves.map((shelf) => (
              <ShelfCard
                key={shelf.name}
                shelf={shelf}
                selected={shelf.name === selectedShelf.name}
                onSelect={() => onSelectShelf(shelf.name)}
              />
            ))}
          </div>
        </section>

        <aside className="panel selected-shelf-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Selected shelf</p>
              <h2>{selectedShelf.name}</h2>
            </div>
            <button className="icon-button" aria-label="More shelf options">
              <MoreHorizontal size={18} />
            </button>
          </div>

          <div className="selected-shelf-kpis">
            <div>
              <span>Books</span>
              <strong>{selectedShelf.count}</strong>
            </div>
            <div>
              <span>Pages</span>
              <strong>{selectedShelf.pages.toLocaleString()}</strong>
            </div>
            <div>
              <span>Open slots</span>
              <strong>{Math.max(0, selectedShelf.capacity - selectedShelf.count)}</strong>
            </div>
          </div>

          <DistributionBar rows={selectedStatusRows} />

          <div className="shelf-detail-block">
            <span>Locations</span>
            <div className="shelf-chip-list">
              {selectedShelf.locations.map((location) => (
                <i key={location}>{location}</i>
              ))}
            </div>
          </div>

          <div className="shelf-detail-block">
            <span>Common tags</span>
            <div className="shelf-chip-list">
              {selectedShelf.tags.map((tag) => (
                <i key={tag.label}>{tag.label} · {tag.value}</i>
              ))}
            </div>
          </div>

          <div className="shelf-book-list">
            {selectedShelf.books.map((book) => (
              <ShelfBookRow key={book.id} book={book} onSelect={() => onSelectBook(book.id)} />
            ))}
          </div>
        </aside>
      </div>

      <section className="panel reshelving-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Reshelving queue</p>
            <h2>Books away from their assigned shelf</h2>
          </div>
          <button className="ghost-button tight">
            <Archive size={16} />
            Mark shelved
          </button>
        </div>
        <div className="reshelving-list">
          {temporaryBooks.map((book) => (
            <button key={book.id} onClick={() => onSelectBook(book.id)}>
              <BookCover book={book} small />
              <span>
                <strong>{book.title}</strong>
                <small>{book.location} · belongs in {book.shelf}</small>
              </span>
              <MapPin size={16} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function PlaceholderView({ view }: { view: View }) {
  return (
    <section className="panel placeholder-panel">
      <div className="placeholder-icon">
        <Sparkles size={26} />
      </div>
      <p className="eyebrow">Queued module</p>
      <h2>{view} is ready for the next mockup pass</h2>
      <p>This prototype currently has full dashboard and shelves workspaces. The surrounding navigation stays visible so the future Electron shell has a stable shape.</p>
    </section>
  );
}

function App() {
  const [activeView, setActiveView] = useState<View>("Dashboard");
  const [selectedId, setSelectedId] = useState("b-003");
  const [selectedShelfName, setSelectedShelfName] = useState("Speculative Fiction");
  const [savedSuggestionIds, setSavedSuggestionIds] = useState<string[]>([]);
  const [dismissedSuggestionIds, setDismissedSuggestionIds] = useState<string[]>([]);
  const [lastGoodreadsSync, setLastGoodreadsSync] = useState("12 min ago");
  const selectedBook = books.find((book) => book.id === selectedId) ?? books[0];

  const metrics = useMemo(() => {
    const authors = new Set(books.map((book) => book.author));
    const nationalities = new Set(books.map((book) => book.authorNationality));
    const read = books.filter((book) => book.status === "Read").length;
    const reading = books.filter((book) => book.status === "Reading" || book.status === "Reference").length;
    const unread = books.filter((book) => book.status === "Unread").length;
    const borrowed = books.filter((book) => book.status === "Borrowed").length;
    const wishlist = books.filter((book) => book.ownership === "Wishlist").length;
    const owned = books.filter((book) => book.ownership === "Owned").length;
    const loaned = books.filter((book) => Boolean(book.loan)).length;
    const rated = books.filter((book) => book.rating);
    const averageRating = rated.reduce((sum, book) => sum + (book.rating ?? 0), 0) / rated.length;
    const pages = books.reduce((sum, book) => sum + book.pages, 0);
    const spend = books.reduce((sum, book) => sum + (book.acquired.price ?? 0), 0);

    const authorRows = Object.entries(countBy(books.map((book) => book.author)))
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
      .slice(0, 5);

    const shelfSummaries = buildShelfSummaries(books);
    const shelfRows = shelfSummaries.map((shelf) => ({ label: shelf.name, value: shelf.count })).slice(0, 6);

    const tagRows = Object.entries(countBy(books.flatMap((book) => book.tags)))
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
      .slice(0, 8);

    const formatRows: CountRow[] = Object.entries(countBy(books.map((book) => book.format))).map(([label, value], index) => ({
      label,
      value,
      color: ["#3f8cff", "#1bbf89", "#f4aa41", "#d36df2"][index] ?? "#7c8aa5"
    }));

    const statusRows: CountRow[] = [
      { label: "Read", value: read, color: "#1bbf89" },
      { label: "Reading", value: reading, color: "#3f8cff" },
      { label: "Unread", value: unread, color: "#f4aa41" },
      { label: "Wishlist", value: wishlist, color: "#d36df2" },
      { label: "Borrowed", value: borrowed, color: "#ef6f6c" }
    ];

    return {
      authors: authors.size,
      nationalities: nationalities.size,
      read,
      reading,
      unread,
      borrowed,
      wishlist,
      owned,
      loaned,
      averageRating,
      pages,
      spend,
      authorRows,
      shelfRows,
      shelfSummaries,
      tagRows,
      formatRows,
      statusRows
    };
  }, []);

  const recentlyAdded = [...books]
    .sort((a, b) => new Date(b.added).getTime() - new Date(a.added).getTime())
    .slice(0, 4);

  const filteredBooks = books.filter((book) => book.ownership !== "Wishlist").slice(0, 10);
  const maxAuthorCount = Math.max(...metrics.authorRows.map((row) => row.value));
  const maxShelfCount = Math.max(...metrics.shelfRows.map((row) => row.value));
  const selectedShelf = metrics.shelfSummaries.find((shelf) => shelf.name === selectedShelfName) ?? metrics.shelfSummaries[0];
  const isShelvesView = activeView === "Shelves";
  const isDashboardView = activeView === "Dashboard";
  const pageTitle = isShelvesView ? "Shelves and locations" : isDashboardView ? "Your library at a glance" : `${activeView} workspace`;
  const pageEyebrow = isShelvesView ? "Organization" : isDashboardView ? "Dashboard" : "Planned view";
  const searchPlaceholder = isShelvesView ? "Search shelf, location, title, author..." : "Search title, author, tag, ISBN...";
  const visibleGoodreadsSuggestions = goodreadsSuggestions.filter((suggestion) => !dismissedSuggestionIds.includes(suggestion.id));
  const handleSaveSuggestion = (id: string) => {
    setSavedSuggestionIds((current) => (current.includes(id) ? current : [...current, id]));
  };
  const handleDismissSuggestion = (id: string) => {
    setDismissedSuggestionIds((current) => (current.includes(id) ? current : [...current, id]));
  };
  const handleRefreshGoodreads = () => {
    setLastGoodreadsSync("just now");
    setDismissedSuggestionIds([]);
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <BookMarked size={24} />
          </div>
          <div>
            <strong>Library Desk</strong>
            <span>Personal catalog</span>
          </div>
        </div>

        <nav aria-label="Primary">
          {navigation.map((item) => (
            <button key={item.label} className={activeView === item.label ? "active" : ""} onClick={() => setActiveView(item.label)}>
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-panel">
          <div className="mini-heading">
            <Sparkles size={16} />
            Import queue
          </div>
          <p>12 ISBNs ready for metadata matching from receipts and saved notes.</p>
          <button>
            <Upload size={15} />
            Review imports
          </button>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">{pageEyebrow}</p>
            <h1>{pageTitle}</h1>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input aria-label="Search catalog" placeholder={searchPlaceholder} />
            <kbd>/</kbd>
          </div>
          <div className="topbar-actions">
            {isShelvesView ? (
              <>
                <button className="ghost-button">
                  <Filter size={17} />
                  Rebalance
                </button>
                <button className="ghost-button">
                  <Download size={17} />
                  Export map
                </button>
                <button className="primary-button">
                  <Archive size={17} />
                  Add shelf
                </button>
              </>
            ) : (
              <>
                <button className="ghost-button">
                  <Import size={17} />
                  Import
                </button>
                <button className="ghost-button">
                  <ScanLine size={17} />
                  Scan ISBN
                </button>
                <button className="primary-button">
                  <BookPlus size={17} />
                  Add book
                </button>
              </>
            )}
          </div>
        </header>

        {isDashboardView ? (
          <>
        <section className="stats-grid" aria-label="Library summary stats">
          <StatCard icon={Library} label="Cataloged books" value={`${books.length}`} subtext={`${metrics.owned} owned, ${metrics.wishlist} wanted`} accent="#3f8cff" />
          <StatCard icon={UsersRound} label="Authors" value={`${metrics.authors}`} subtext={`Across ${metrics.nationalities} nationalities`} accent="#1bbf89" />
          <StatCard icon={BookOpenCheck} label="In progress" value={`${metrics.reading}`} subtext={`${metrics.pages.toLocaleString()} total pages tracked`} accent="#f4aa41" />
          <StatCard icon={Handshake} label="Loaned out" value={`${metrics.loaned}`} subtext="1 due in the next 30 days" accent="#d36df2" />
          <StatCard icon={Star} label="Avg. rating" value={metrics.averageRating.toFixed(1)} subtext="Among completed books" accent="#f4c95d" />
          <StatCard icon={CircleDollarSign} label="Tracked spend" value={currency.format(metrics.spend)} subtext="Excludes gifts and wishlist" accent="#ef6f6c" />
        </section>

        <div className="content-grid">
          <section className="main-column">
            <div className="panel collection-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Collection health</p>
                  <h2>Reading, ownership, and formats</h2>
                </div>
                <button className="icon-button" aria-label="More collection options">
                  <MoreHorizontal size={18} />
                </button>
              </div>
              <div className="collection-grid">
                <DistributionBar rows={metrics.statusRows} />
                <DistributionBar rows={metrics.formatRows} />
              </div>
            </div>

            <GoodreadsSuggestionsPanel
              suggestions={visibleGoodreadsSuggestions}
              savedIds={savedSuggestionIds}
              onSave={handleSaveSuggestion}
              onDismiss={handleDismissSuggestion}
              onRefresh={handleRefreshGoodreads}
              lastSync={lastGoodreadsSync}
            />

            <div className="split-panels">
              <div className="panel">
                <div className="panel-header compact">
                  <div>
                    <p className="eyebrow">Authors</p>
                    <h2>Top by book count</h2>
                  </div>
                  <UsersRound size={18} />
                </div>
                <div className="meter-list">
                  {metrics.authorRows.map((row) => (
                    <HorizontalMeter key={row.label} label={row.label} value={row.value} max={maxAuthorCount} detail={`${row.value} ${row.value === 1 ? "book" : "books"}`} />
                  ))}
                </div>
              </div>

              <div className="panel">
                <div className="panel-header compact">
                  <div>
                    <p className="eyebrow">Shelves</p>
                    <h2>Physical organization</h2>
                  </div>
                  <Archive size={18} />
                </div>
                <div className="meter-list">
                  {metrics.shelfRows.map((row) => (
                    <HorizontalMeter key={row.label} label={row.label} value={row.value} max={maxShelfCount} detail={`${row.value} items`} />
                  ))}
                </div>
              </div>
            </div>

            <div className="panel catalog-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Catalog preview</p>
                  <h2>Books that need attention</h2>
                </div>
                <div className="panel-actions">
                  <button className="ghost-button tight">
                    <Filter size={16} />
                    Filter
                  </button>
                  <button className="ghost-button tight">
                    <Download size={16} />
                    Export
                  </button>
                </div>
              </div>

              <div className="filter-tabs" aria-label="Quick filters">
                {quickFilters.map((filter, index) => (
                  <button key={filter} className={index === 0 ? "selected" : ""}>
                    {filter}
                  </button>
                ))}
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Author</th>
                      <th>Shelf</th>
                      <th>Status</th>
                      <th>Format</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBooks.map((book) => (
                      <tr key={book.id} className={book.id === selectedBook.id ? "selected-row" : ""} onClick={() => setSelectedId(book.id)}>
                        <td>
                          <div className="title-cell">
                            <BookCover book={book} small />
                            <div>
                              <strong>{book.title}</strong>
                              <span>{book.year} · {book.pages} pages</span>
                            </div>
                          </div>
                        </td>
                        <td>{book.author}</td>
                        <td>{book.shelf}</td>
                        <td>
                          <span className={`status-pill status-${book.status.toLowerCase()}`}>{book.status}</span>
                        </td>
                        <td>{book.format}</td>
                        <td><Rating value={book.rating} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <aside className="detail-column">
            <section className="panel book-detail">
              <div className="detail-actions">
                <button className="icon-button" aria-label="Open detail panel">
                  <PanelRightOpen size={18} />
                </button>
                <button className="icon-button" aria-label="Edit metadata">
                  <Edit3 size={18} />
                </button>
              </div>

              <BookCover book={selectedBook} />
              <div className="detail-title">
                <p className="eyebrow">Selected book</p>
                <h2>{selectedBook.title}</h2>
                {selectedBook.subtitle ? <p>{selectedBook.subtitle}</p> : null}
                <span>by {selectedBook.author}</span>
              </div>

              <div className="progress-card">
                <div>
                  <BookOpenCheck size={18} />
                  <span>{selectedBook.status}</span>
                </div>
                <strong>{selectedBook.progress}%</strong>
                <div className="progress-track">
                  <span style={{ width: `${selectedBook.progress}%` }} />
                </div>
              </div>

              <div className="tag-cloud">
                {selectedBook.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <div className="metadata-grid">
                <MetadataLine icon={Bookmark} label="Shelf" value={selectedBook.shelf} />
                <MetadataLine icon={MapPin} label="Location" value={selectedBook.location} />
                <MetadataLine icon={FileText} label="ISBN" value={selectedBook.isbn} />
                <MetadataLine icon={CalendarDays} label="Published" value={`${selectedBook.year} · ${selectedBook.publisher}`} />
                <MetadataLine icon={ListChecks} label="Edition" value={selectedBook.edition} />
                <MetadataLine icon={UserRound} label="Author country" value={selectedBook.authorNationality} />
              </div>

              <div className="notes-box">
                <div>
                  <span>Acquisition</span>
                  <strong>{formatDate(selectedBook.acquired.date)} · {selectedBook.acquired.source}</strong>
                  <p>{selectedBook.acquired.price == null ? "No purchase price recorded" : `${currency.format(selectedBook.acquired.price)} purchase price`}</p>
                </div>
                {selectedBook.loan ? (
                  <div>
                    <span>Loan</span>
                    <strong>With {selectedBook.loan.to}</strong>
                    <p>Due {formatDate(selectedBook.loan.due)}</p>
                  </div>
                ) : null}
                <div>
                  <span>Notes</span>
                  <p>{selectedBook.notes}</p>
                </div>
              </div>
            </section>

            <section className="panel activity-panel">
              <div className="panel-header compact">
                <div>
                  <p className="eyebrow">Recent</p>
                  <h2>Added this season</h2>
                </div>
                <ChevronDown size={18} />
              </div>
              <div className="activity-list">
                {recentlyAdded.map((book) => (
                  <button key={book.id} onClick={() => setSelectedId(book.id)}>
                    <BookCover book={book} small />
                    <span>
                      <strong>{book.title}</strong>
                      <small>{formatDate(book.added)} · {book.shelf}</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel tags-panel">
              <div className="panel-header compact">
                <div>
                  <p className="eyebrow">Tags</p>
                  <h2>Common subjects</h2>
                </div>
                <Tags size={18} />
              </div>
              <div className="subject-cloud">
                {metrics.tagRows.map((tag) => (
                  <span key={tag.label}>
                    {tag.label}
                    <strong>{tag.value}</strong>
                  </span>
                ))}
              </div>
            </section>
          </aside>
        </div>
          </>
        ) : isShelvesView ? (
          <ShelvesView
            shelves={metrics.shelfSummaries}
            selectedShelf={selectedShelf}
            onSelectShelf={setSelectedShelfName}
            onSelectBook={setSelectedId}
          />
        ) : (
          <PlaceholderView view={activeView} />
        )}
      </section>
    </main>
  );
}

export default App;
