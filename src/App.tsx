import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  checkDuplicate,
  recommendFragrances,
  searchAndFilterFragrances,
  sortFragrances,
  type CollectionFilters,
  type DuplicateMatch,
  type Recommendation,
  type SortOption,
} from "./fragranceServices";

type Screen = "welcome" | "collection" | "discover" | "add" | "edit" | "detail" | "help";

export type Fragrance = {
  id: string;
  name: string;
  brand: string;
  notes: string;
  season: string;
  occasion: string;
  bottle:
    | "oval"
    | "square"
    | "tall"
    | "cylinder"
    | "rounded"
    | "wide"
    | "compact"
    | "apothecary"
    | "sculptural";
};

export type Draft = Omit<Fragrance, "id" | "bottle">;

const SEASON_OPTIONS = ["Spring", "Summer", "Fall", "Winter"];
const OCCASION_OPTIONS = ["Daytime", "Evening", "Casual", "Formal"];

const INITIAL_FRAGRANCES: Fragrance[] = [
  {
    id: "sample-philosykos",
    name: "Philosykos",
    brand: "Diptyque",
    notes: "Fig leaves, fig tree sap, fig wood, black pepper, white cedar",
    season: "Spring / Summer",
    occasion: "Daytime / Casual",
    bottle: "oval",
  },
  {
    id: "sample-by-the-fireplace",
    name: "By the Fireplace",
    brand: "Maison Margiela",
    notes: "Chestnut, clove, guaiac wood, vanilla accord",
    season: "Fall / Winter",
    occasion: "Evening / Casual",
    bottle: "tall",
  },
  {
    id: "sample-another-13",
    name: "Another 13",
    brand: "Le Labo",
    notes: "Ambroxyde, jasmine, moss",
    season: "Spring / Summer / Fall",
    occasion: "Daytime / Evening / Casual / Formal",
    bottle: "tall",
  },
  {
    id: "sample-bal-dafrique",
    name: "Bal d'Afrique",
    brand: "Byredo",
    notes:
      "Bergamot, African marigold, blackcurrant, violet, cyclamen, cedarwood, vetiver, tonka bean, musk",
    season: "Spring / Summer",
    occasion: "Daytime / Casual",
    bottle: "square",
  },
  {
    id: "sample-1957",
    name: "1957",
    brand: "Chanel",
    notes: "White musk, neroli, iris, cedar-musk accord",
    season: "Spring / Fall",
    occasion: "Daytime / Formal",
    bottle: "square",
  },
  {
    id: "sample-gaiac-10",
    name: "Gaiac 10",
    brand: "Le Labo",
    notes: "Gaiac wood, musk, cedar, olibanum",
    season: "Fall / Winter",
    occasion: "Daytime / Evening / Casual",
    bottle: "tall",
  },
  {
    id: "sample-orpheon",
    name: "Orphéon",
    brand: "Diptyque",
    notes: "Juniper berry, cedar, tonka bean",
    season: "Spring / Fall / Winter",
    occasion: "Evening / Formal",
    bottle: "oval",
  },
  {
    id: "sample-aurner",
    name: "Aurner",
    brand: "Aesop",
    notes: "Magnolia leaf, Roman chamomile, cedar heart",
    season: "Spring / Summer / Fall",
    occasion: "Daytime / Casual",
    bottle: "square",
  },
  {
    id: "sample-silver-musk",
    name: "Silver Musk",
    brand: "Nasomatto",
    notes: "Musk",
    season: "Spring / Summer",
    occasion: "Daytime / Casual",
    bottle: "square",
  },
  {
    id: "sample-white-rice",
    name: "White Rice",
    brand: "d'Annam",
    notes: "Rice, pandan, orris, jasmine, tonka bean, white musk",
    season: "Spring / Fall",
    occasion: "Daytime / Casual",
    bottle: "tall",
  },
  {
    id: "sample-musk-kashmir",
    name: "Musk Kashmir",
    brand: "Attar Collection",
    notes: "White musk, white pepper, sandalwood, gardenia, clove",
    season: "Spring / Fall / Winter",
    occasion: "Daytime / Casual",
    bottle: "square",
  },
  {
    id: "sample-musc-infini",
    name: "Musc Infini",
    brand: "EX NIHILO",
    notes:
      "Bergamot, grapefruit, ambrette, rose absolute, patchouli, powdery musk, benzoin, vanilla, tonka bean",
    season: "Fall / Winter",
    occasion: "Evening / Formal",
    bottle: "tall",
  },
  {
    id: "sample-vanilla-haze",
    name: "Vanilla Haze",
    brand: "Fugazzi",
    notes:
      "Mandarin, coconut milk, almond, hazelnut, vanilla pod, tonka bean, jasmine, crème brûlée, white amber, sweet musk",
    season: "Fall / Winter",
    occasion: "Evening / Casual",
    bottle: "square",
  },
];

const EMPTY_DRAFT: Draft = {
  name: "",
  brand: "",
  notes: "",
  season: "Spring",
  occasion: "Casual",
};

const STORAGE_KEY = "scentfolio-fragrances-v1";

function loadFragrances(): Fragrance[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_FRAGRANCES;

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return INITIAL_FRAGRANCES;

    const isValid = parsed.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.brand === "string" &&
        typeof item.notes === "string" &&
        typeof item.season === "string" &&
        typeof item.occasion === "string",
    );

    return isValid ? (parsed as Fragrance[]) : INITIAL_FRAGRANCES;
  } catch {
    return INITIAL_FRAGRANCES;
  }
}

function Icon({
  name,
  size = 22,
}: {
  name: "arrow" | "mail" | "check" | "plus" | "close";
  size?: number;
}) {
  const paths: Record<string, ReactNode> = {
    arrow: (
      <>
        <path d="M20 12H4" />
        <path d="m10 6-6 6 6 6" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
      width={size}
    >
      {paths[name]}
    </svg>
  );
}

function BottleArt({
  variant = "square",
  label = "SF",
  brand = "",
  large = false,
}: {
  variant?: Fragrance["bottle"];
  label?: string;
  brand?: string;
  large?: boolean;
}) {
  const words = brand.trim().split(/\s+/);
  const brandMark =
    brand.length <= 10
      ? brand.toUpperCase()
      : words
          .map((word) => word[0])
          .join("")
          .toUpperCase();
  const art: Record<Fragrance["bottle"], ReactNode> = {
    cylinder: (
      <>
        <rect x="78" y="9" width="54" height="31" rx="3" className="dark-cap" />
        <path d="M88 40v18h34V40" />
        <path d="M65 61h80l7 164H58Z" />
        <path d="M70 72h70l4 142H66Z" />
        <rect x="76" y="103" width="58" height="72" rx="1" />
      </>
    ),
    rounded: (
      <>
        <path d="M80 39c0-20 11-31 25-31s25 11 25 31Z" className="dark-cap" />
        <path d="M89 39v20h32V39" />
        <path d="M61 70c0-10 8-18 18-18h52c10 0 18 8 18 18v144c0 10-8 18-18 18H79c-10 0-18-8-18-18Z" />
        <rect x="73" y="108" width="64" height="54" rx="3" />
      </>
    ),
    wide: (
      <>
        <path d="m79 42 9-30h34l9 30" />
        <path d="M75 43h60v24H75Z" className="dark-cap" />
        <path d="M42 76h126v150H42Z" />
        <path d="M51 85h108v132H51Z" />
        <rect x="68" y="112" width="74" height="65" />
        <path d="m68 112 9 9h56l9-9" />
      </>
    ),
    square: (
      <>
        <rect x="75" y="10" width="60" height="34" rx="3" />
        <path d="M88 44v24M122 44v24" />
        <rect x="45" y="68" width="120" height="165" rx="15" />
        <rect x="54" y="77" width="102" height="147" rx="10" />
        <rect x="76" y="112" width="58" height="72" rx="2" />
      </>
    ),
    oval: (
      <>
        <path d="M83 39V20h44v19" />
        <rect x="77" y="8" width="56" height="24" rx="2" className="dark-cap" />
        <path d="M64 56c-14 10-24 32-24 62v81c0 24 12 36 36 36h58c24 0 36-12 36-36v-81c0-30-10-52-24-62-12-8-28-10-41-10s-29 2-41 10Z" />
        <ellipse cx="105" cy="137" rx="38" ry="58" />
        <ellipse cx="105" cy="137" rx="31" ry="49" />
      </>
    ),
    compact: (
      <>
        <path d="M57 16h96v56l-16 10H73L57 72Z" className="dark-cap" />
        <path d="M84 82v17h42V82" />
        <rect x="60" y="98" width="90" height="132" rx="9" />
        <rect x="72" y="127" width="66" height="55" rx="2" />
      </>
    ),
    apothecary: (
      <>
        <rect x="88" y="7" width="34" height="25" rx="2" />
        <path d="M83 32h44v23H83Z" />
        <path d="M79 55 55 76v150h100V76l-24-21Z" />
        <path d="M55 76h100M66 88h78v126H66Z" />
        <rect x="73" y="107" width="64" height="78" rx="2" />
        <path d="M80 117h50M80 175h50" />
      </>
    ),
    sculptural: (
      <>
        <path d="m86 43 7-31h24l7 31" />
        <path d="m75 45 30-22 30 22-10 25H85Z" className="dark-cap" />
        <path d="M64 88 85 69h40l21 19 14 131-55 15-55-15Z" />
        <path d="m64 88 41 17 41-17M105 105v129" />
        <path d="m72 199 33-12 33 12" />
        <rect x="78" y="120" width="54" height="50" rx="10" />
      </>
    ),
    tall: (
      <>
        <rect x="84" y="8" width="42" height="32" rx="3" />
        <path d="M91 40v21h28V40" />
        <rect x="63" y="61" width="84" height="168" rx="8" />
        <rect x="73" y="74" width="64" height="142" rx="4" />
        <rect x="78" y="111" width="54" height="64" />
      </>
    ),
  };

  return (
    <svg
      aria-label={`${brand ? `${brand} ` : ""}${label} fragrance bottle illustration`}
      className={`bottle-art ${large ? "large" : ""}`}
      viewBox="0 0 210 250"
    >
      <ellipse cx="105" cy="236" rx="68" ry="6" fill="#d7d5ce" opacity=".5" />
      {art[variant] ?? art.square}
      <text className="brand-label" x="105" y="143" textAnchor="middle">
        {brandMark || label.slice(0, 2).toUpperCase()}
      </text>
      <text className="tiny" x="105" y="158" textAnchor="middle">
        {label.slice(0, 14).toUpperCase()}
      </text>
    </svg>
  );
}

function bottleFor(fragrance: Fragrance): Fragrance["bottle"] {
  const brand = fragrance.brand.trim().toLocaleLowerCase();
  if (brand === "le labo") return "cylinder";
  if (brand === "byredo") return "rounded";
  if (brand === "chanel" || brand === "ex nihilo") return "wide";
  if (brand === "diptyque") return "oval";
  if (brand === "maison margiela" || brand === "aesop") return "apothecary";
  if (brand === "nasomatto") return "compact";
  if (brand === "attar collection" || brand === "fugazzi") return "sculptural";
  return fragrance.bottle;
}

function PrimaryButton({
  children,
  onClick,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button className={`primary-button ${className}`} onClick={onClick} type={type}>
      {children}
    </button>
  );
}

function TopNav({
  active,
  go,
  title = "Scentfolio",
}: {
  active?: "collection" | "discover" | "add" | "help";
  go: (screen: Screen) => void;
  title?: string;
}) {
  return (
    <header className="site-header">
      <button className="wordmark" onClick={() => go("welcome")}>
        {title}
      </button>
      <nav aria-label="Main navigation">
        <button
          className={active === "collection" ? "active" : ""}
          onClick={() => go("collection")}
        >
          Collection
        </button>
        <button className={active === "discover" ? "active" : ""} onClick={() => go("discover")}>
          Discover
        </button>
        <button className={active === "add" ? "active" : ""} onClick={() => go("add")}>
          Add Fragrance
        </button>
        <button className={active === "help" ? "active" : ""} onClick={() => go("help")}>
          Help
        </button>
      </nav>
    </header>
  );
}

function Stepper({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="stepper" aria-label={`Step ${step} of 3`}>
      {[1, 2, 3].map((number, index) => (
        <div className={number <= step ? "complete" : ""} key={number}>
          <span>{number < step ? <Icon name="check" size={17} /> : number}</span>
          <p>Step {number}</p>
          {index < 2 && <i />}
        </div>
      ))}
    </div>
  );
}

function Welcome({ go }: { go: (screen: Screen) => void }) {
  return (
    <section className="welcome-screen">
      <div className="welcome-title">SCENTFOLIO</div>
      <p className="welcome-tagline">A quiet fragrance archive</p>
      <div className="welcome-bottle">
        <BottleArt />
      </div>
      <p className="welcome-copy">
        Keep track of the fragrances you own and revisit details like notes, brand, season and more
        — all in one place.
      </p>
      <PrimaryButton onClick={() => go("collection")}>Enter Collection</PrimaryButton>
      <button className="text-link" onClick={() => go("help")}>
        View Help
      </button>
    </section>
  );
}

function FragranceCard({
  fragrance,
  onDetail,
  onRemove,
  recommendation,
  featured = false,
}: {
  fragrance: Fragrance;
  onDetail: () => void;
  onRemove?: () => void;
  recommendation?: number;
  featured?: boolean;
}) {
  return (
    <article className={`fragrance-card ${featured ? "featured-card" : ""}`}>
      {featured && <p className="best-match">Best match</p>}
      <div className="card-art">
        <BottleArt brand={fragrance.brand} label={fragrance.name} variant={bottleFor(fragrance)} />
      </div>
      <div className="card-copy">
        <h2>{fragrance.name}</h2>
        <p className="brand">{fragrance.brand}</p>
        <p className="notes" title={fragrance.notes}>
          {fragrance.notes}
        </p>
        {recommendation !== undefined && (
          <div className="match-details">
            <p>{fragrance.season}</p>
            <p>{fragrance.occasion}</p>
            <strong>{recommendation}% match</strong>
          </div>
        )}
        <div className="card-rule" />
      </div>
      <div className="card-actions">
        <button onClick={onDetail}>
          {recommendation !== undefined ? "View fragrance" : "Show Details"}
        </button>
        {onRemove && <button onClick={onRemove}>Remove</button>}
      </div>
    </article>
  );
}

function Collection({
  fragrances,
  go,
  view,
  askRemove,
  loadSamples,
  missingSampleCount,
}: {
  fragrances: Fragrance[];
  go: (screen: Screen) => void;
  view: (fragrance: Fragrance) => void;
  askRemove: (fragrance: Fragrance) => void;
  loadSamples: () => void;
  missingSampleCount: number;
}) {
  const EMPTY_FILTERS: CollectionFilters = { brands: [], seasons: [], occasions: [] };
  const [query, setQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterDraft, setFilterDraft] = useState<CollectionFilters>(EMPTY_FILTERS);
  const [filters, setFilters] = useState<CollectionFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortOption>("default");
  const [visible, setVisible] = useState<Fragrance[]>(fragrances);
  const [collectionError, setCollectionError] = useState("");
  const [loadingCollection, setLoadingCollection] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const options = useMemo(
    () => ({
      brands: [...new Set(fragrances.map((item) => item.brand))].sort(),
      seasons: SEASON_OPTIONS,
      occasions: OCCASION_OPTIONS,
    }),
    [fragrances],
  );

  useEffect(() => {
    let current = true;
    setCollectionError("");
    setLoadingCollection(true);
    void searchAndFilterFragrances(fragrances, query, filters)
      .then((results) => sortFragrances(results, sort))
      .then((results) => {
        if (current) setVisible(results);
      })
      .catch(() => {
        if (current) setCollectionError("Unable to update your collection. Please check the service and retry.");
      })
      .finally(() => {
        if (current) setLoadingCollection(false);
      });
    return () => {
      current = false;
    };
  }, [fragrances, query, filters, sort, retryCount]);

  const toggleFilter = (category: keyof CollectionFilters, value: string) => {
    setFilterDraft((current) => ({
      ...current,
      [category]: current[category].includes(value)
        ? current[category].filter((item) => item !== value)
        : [...current[category], value],
    }));
  };

  const clearFilters = () => {
    setFilterDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
  };

  return (
    <>
      <TopNav active="collection" go={go} />
      <main className="page collection-page">
        <PrimaryButton className="add-wide" onClick={() => go("add")}>
          <Icon name="plus" size={21} /> Add Fragrance
        </PrimaryButton>
        {missingSampleCount > 0 && (
          <button className="sample-loader" onClick={loadSamples}>
            Add {missingSampleCount} missing sample{" "}
            {missingSampleCount === 1 ? "fragrance" : "fragrances"}
          </button>
        )}
        {fragrances.length > 0 && (
          <section className="collection-tools" aria-label="Collection tools">
            <label className="search-control">
              <span>Search your collection</span>
              <div>
                <input
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Name, brand, or notes"
                  type="search"
                  value={query}
                />
                {query && (
                  <button aria-label="Clear search" onClick={() => setQuery("")} type="button">
                    Clear
                  </button>
                )}
              </div>
            </label>
            <div className="tool-row">
              <button
                aria-expanded={filterOpen}
                className="filter-toggle"
                onClick={() => setFilterOpen((current) => !current)}
              >
                Filter ({Object.values(filters).flat().length})
              </button>
              <label className="sort-control">
                <span>Sort by</span>
                <select
                  onChange={(event) => setSort(event.target.value as SortOption)}
                  value={sort}
                >
                  <option value="default">Default collection order</option>
                  <option value="name-asc">Fragrance name: A–Z</option>
                  <option value="name-desc">Fragrance name: Z–A</option>
                  <option value="brand-asc">Brand: A–Z</option>
                  <option value="brand-desc">Brand: Z–A</option>
                </select>
              </label>
            </div>
            {filterOpen && (
              <div className="filter-panel">
                {(["brands", "seasons", "occasions"] as const).map((category) => (
                  <details className="filter-category" key={category}>
                    <summary>
                      <span>{category.slice(0, -1)}</span>
                      <span>{filterDraft[category].length || "All"}</span>
                    </summary>
                    <fieldset>
                      <legend className="visually-hidden">Filter by {category}</legend>
                      {options[category].map((option) => (
                        <label key={option}>
                          <input
                            checked={filterDraft[category].includes(option)}
                            onChange={() => toggleFilter(category, option)}
                            type="checkbox"
                          />
                          {option}
                        </label>
                      ))}
                    </fieldset>
                  </details>
                ))}
                <div className="filter-actions">
                  <button onClick={clearFilters}>Clear all</button>
                  <PrimaryButton
                    onClick={() => {
                      setFilters(filterDraft);
                      setFilterOpen(false);
                    }}
                  >
                    Apply filters
                  </PrimaryButton>
                </div>
              </div>
            )}
            <p className="result-count" aria-live="polite">
              {loadingCollection ? "Updating collection…" : collectionError ? "Results unavailable" : `${visible.length} ${visible.length === 1 ? "fragrance" : "fragrances"} found`}
            </p>
          </section>
        )}
        {collectionError ? (
          <div className="no-results" role="alert">
            <p>{collectionError}</p>
            <button onClick={() => setRetryCount((count) => count + 1)}>Retry</button>
          </div>
        ) : loadingCollection ? (
          <p role="status">Updating collection…</p>
        ) : fragrances.length > 0 ? (
          visible.length > 0 ? (
            <div className="collection-grid">
              {visible.map((fragrance) => (
                <FragranceCard
                  fragrance={fragrance}
                  key={fragrance.id}
                  onDetail={() => view(fragrance)}
                  onRemove={() => askRemove(fragrance)}
                />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h2>No fragrances match</h2>
              <p>Try a different search or clear your filters to see more of your collection.</p>
              <button
                onClick={() => {
                  setQuery("");
                  clearFilters();
                }}
              >
                Clear search and filters
              </button>
            </div>
          )
        ) : (
          <div className="empty-state">
            <BottleArt />
            <h1>Your archive is quiet</h1>
            <p>Add a fragrance to begin your personal collection.</p>
            <PrimaryButton onClick={() => go("add")}>Add your first fragrance</PrimaryButton>
          </div>
        )}
        <button className="secondary-add" onClick={() => go("add")}>
          Add another fragrance
        </button>
      </main>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function MultiChoiceField({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const selected = value
    .split("/")
    .map((item) => item.trim())
    .filter(Boolean);
  const choices = [...options, ...selected.filter((item) => !options.includes(item))];

  const toggle = (choice: string) => {
    const next = selected.includes(choice)
      ? selected.filter((item) => item !== choice)
      : [...selected, choice];
    onChange(next.join(" / "));
  };

  return (
    <fieldset className="multi-choice-field">
      <legend>{label}</legend>
      <div>
        {choices.map((choice) => (
          <label key={choice}>
            <input
              checked={selected.includes(choice)}
              onChange={() => toggle(choice)}
              type="checkbox"
            />
            <span>{choice}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function AddFragrance({
  draft,
  setDraft,
  go,
  submitFragrance,
  fragrances,
  view,
  editing,
}: {
  draft: Draft;
  setDraft: (draft: Draft) => void;
  go: (screen: Screen) => void;
  submitFragrance: (draft: Draft) => void;
  fragrances: Fragrance[];
  view: (fragrance: Fragrance) => void;
  editing?: Fragrance;
}) {
  const [error, setError] = useState("");
  const [duplicate, setDuplicate] = useState<DuplicateMatch>(null);
  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const update = (key: keyof Draft, value: string) => setDraft({ ...draft, [key]: value });
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("Please enter a fragrance name.");
      return;
    }

    setError("");
    setChecking(true);
    setCheckFailed(false);
    try {
      const identityChanged =
        !editing ||
        draft.name.trim().toLocaleLowerCase() !== editing.name.trim().toLocaleLowerCase() ||
        draft.brand.trim().toLocaleLowerCase() !== editing.brand.trim().toLocaleLowerCase();
      const match = identityChanged
        ? await checkDuplicate(
            fragrances.filter((fragrance) => fragrance.id !== editing?.id),
            draft,
          )
        : null;
      if (match) setDuplicate(match);
      else submitFragrance(draft);
    } catch {
      setCheckFailed(true);
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      <TopNav active="add" go={go} title={editing ? "Edit Fragrance" : "Scentfolio"} />
      <main className="page form-page">
        {editing && (
          <div className="step-intro edit-intro">
            <p>COLLECTION ENTRY</p>
            <h1>Edit Fragrance</h1>
            <span>Update the details you want to keep in your archive.</span>
          </div>
        )}
        <Stepper step={1} />
        <form noValidate onSubmit={save}>
          <Field label="Fragrance Name">
            <input
              aria-describedby={error ? "name-error" : undefined}
              aria-invalid={Boolean(error)}
              onChange={(event) => {
                update("name", event.target.value);
                if (error && event.target.value.trim()) setError("");
              }}
              required
              value={draft.name}
            />
            {error && (
              <span className="field-error" id="name-error" role="alert">
                {error}
              </span>
            )}
          </Field>
          <Field label="Brand">
            <input
              onChange={(event) => update("brand", event.target.value)}
              required
              value={draft.brand}
            />
          </Field>
          <Field label="Notes">
            <textarea
              onChange={(event) => update("notes", event.target.value)}
              value={draft.notes}
            />
          </Field>
          <MultiChoiceField
            label="Season"
            onChange={(value) => update("season", value)}
            options={SEASON_OPTIONS}
            value={draft.season}
          />
          <MultiChoiceField
            label="Occasion"
            onChange={(value) => update("occasion", value)}
            options={OCCASION_OPTIONS}
            value={draft.occasion}
          />
          <div className="form-actions">
            <button
              onClick={() => {
                setDraft(EMPTY_DRAFT);
                if (editing) view(editing);
                else go("collection");
              }}
              type="button"
            >
              Cancel
            </button>
            <PrimaryButton type="submit">
              {checking ? "Checking…" : editing ? "Save Changes" : "Save Fragrance"}
            </PrimaryButton>
          </div>
          {checkFailed && (
            <div className="inline-error" role="alert">
              <p>We couldn’t check for duplicates. Your information is still here.</p>
              <button type="submit">Retry duplicate check</button>
            </div>
          )}
        </form>
      </main>
      {duplicate && (
        <DuplicateDialog
          addAnyway={() => {
            setDuplicate(null);
            submitFragrance(draft);
          }}
          close={() => setDuplicate(null)}
          confirmLabel={editing ? "Save changes anyway" : "Add anyway"}
          match={duplicate}
          view={() => {
            setDuplicate(null);
            view(duplicate.fragrance);
          }}
        />
      )}
    </>
  );
}

function DuplicateDialog({
  match,
  close,
  view,
  addAnyway,
  confirmLabel,
}: {
  match: Exclude<DuplicateMatch, null>;
  close: () => void;
  view: () => void;
  addAnyway: () => void;
  confirmLabel: string;
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-labelledby="duplicate-title"
        aria-modal="true"
        className="remove-modal"
        role="dialog"
      >
        <div className="warning-mark">!</div>
        <h2 id="duplicate-title">Already in your collection?</h2>
        {match.kind === "exact" ? (
          <p>
            <strong>{match.fragrance.name}</strong> by {match.fragrance.brand} already exists in
            your collection.
          </p>
        ) : (
          <p>
            We found a similar fragrance: <strong>{match.fragrance.name}</strong> by{" "}
            {match.fragrance.brand} ({match.similarity}% similar).
          </p>
        )}
        <div>
          <button onClick={close}>Return to form</button>
          {match.kind === "exact" ? (
            <PrimaryButton onClick={view}>View existing fragrance</PrimaryButton>
          ) : (
            <PrimaryButton onClick={addAnyway}>{confirmLabel}</PrimaryButton>
          )}
        </div>
      </section>
    </div>
  );
}

function Detail({
  fragrance,
  go,
  askRemove,
  edit,
}: {
  fragrance: Fragrance;
  go: (screen: Screen) => void;
  askRemove: () => void;
  edit: () => void;
}) {
  return (
    <>
      <TopNav go={go} title="Fragrance Details" />
      <main className="page detail-page">
        <button className="back-button" onClick={() => go("collection")}>
          <Icon name="arrow" /> Back to Collection
        </button>
        <div className="detail-layout">
          <div className="detail-art">
            <BottleArt
              brand={fragrance.brand}
              label={fragrance.name}
              large
              variant={bottleFor(fragrance)}
            />
          </div>
          <div className="detail-information">
            <p className="detail-kicker">FRAGRANCE NAME</p>
            <h1>{fragrance.name}</h1>
            <p className="detail-brand">{fragrance.brand}</p>
            <dl>
              <div>
                <dt>Notes</dt>
                <dd>{fragrance.notes}</dd>
              </div>
              <div>
                <dt>Season</dt>
                <dd>{fragrance.season}</dd>
              </div>
              <div>
                <dt>Occasion</dt>
                <dd>{fragrance.occasion}</dd>
              </div>
            </dl>
            <div className="detail-actions">
              <PrimaryButton onClick={edit}>Edit Fragrance</PrimaryButton>
              <button onClick={() => go("collection")}>Back to Collection</button>
              <button className="remove-action" onClick={askRemove}>
                Remove Fragrance
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

function ConfirmRemove({
  fragrance,
  cancel,
  confirm,
}: {
  fragrance: Fragrance;
  cancel: () => void;
  confirm: () => void;
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-labelledby="remove-title"
        aria-modal="true"
        className="remove-modal"
        role="dialog"
      >
        <div className="warning-mark">!</div>
        <h2 id="remove-title">Remove fragrance?</h2>
        <p>
          This will permanently delete <strong>{fragrance.name}</strong> from your collection.
        </p>
        <div>
          <button onClick={cancel}>Cancel</button>
          <PrimaryButton onClick={confirm}>Delete</PrimaryButton>
        </div>
      </section>
    </div>
  );
}

function ConfirmSampleReset({ cancel, confirm }: { cancel: () => void; confirm: () => void }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-labelledby="reset-title"
        aria-modal="true"
        className="remove-modal"
        role="dialog"
      >
        <div className="warning-mark">!</div>
        <h2 id="reset-title">Reset sample collection?</h2>
        <p>
          This will replace your current collection with the 13 corrected default fragrances.
          Fragrances you added or edited will be removed only if you confirm.
        </p>
        <div>
          <button onClick={cancel}>Cancel</button>
          <PrimaryButton onClick={confirm}>Reset collection</PrimaryButton>
        </div>
      </section>
    </div>
  );
}

function Discover({
  fragrances,
  go,
  view,
}: {
  fragrances: Fragrance[];
  go: (screen: Screen) => void;
  view: (fragrance: Fragrance) => void;
}) {
  const [season, setSeason] = useState("");
  const [occasion, setOccasion] = useState("");
  const [status, setStatus] = useState<"initial" | "loading" | "results" | "error">("initial");
  const [results, setResults] = useState<Recommendation[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const find = async () => {
    if (!season && !occasion) {
      setErrorMessage("Choose at least one preference, then try again.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      setResults(await recommendFragrances(fragrances, season, occasion));
      setStatus("results");
    } catch {
      setErrorMessage(
        "We couldn’t complete your recommendation. Your preferences are still selected.",
      );
      setStatus("error");
    }
  };

  return (
    <>
      <TopNav active="discover" go={go} />
      <main className="page discover-page">
        <header className="discover-intro">
          <p>DISCOVER</p>
          <h1>Find your scent</h1>
          <span>A fragrance for the moment.</span>
        </header>
        <section className="preference-panel" aria-label="Fragrance preferences">
          <fieldset>
            <legend>Season</legend>
            <div className="preference-options">
              {SEASON_OPTIONS.map((option) => (
                <button
                  aria-pressed={season === option}
                  className={season === option ? "selected" : ""}
                  key={option}
                  onClick={() => setSeason(season === option ? "" : option)}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Occasion</legend>
            <div className="preference-options">
              {OCCASION_OPTIONS.map((option) => (
                <button
                  aria-pressed={occasion === option}
                  className={occasion === option ? "selected" : ""}
                  key={option}
                  onClick={() => setOccasion(occasion === option ? "" : option)}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <PrimaryButton onClick={find}>Find my fragrance</PrimaryButton>
        </section>
        <section className="recommendations" aria-live="polite">
          {status === "initial" && (
            <div className="discover-state">
              <h2>Your collection, considered</h2>
              <p>Choose a season, an occasion, or both to find a fragrance that fits.</p>
            </div>
          )}
          {status === "loading" && (
            <div className="discover-state">
              <h2>Considering your collection…</h2>
              <p>Matching your preferences with the fragrances you own.</p>
            </div>
          )}
          {status === "error" && (
            <div className="discover-state" role="alert">
              <h2>We couldn’t find your scent yet</h2>
              <p>{errorMessage}</p>
              <button onClick={find}>Retry</button>
            </div>
          )}
          {status === "results" &&
            (results.length > 0 ? (
              <>
                <div className="results-heading">
                  <h2>Your recommendations</h2>
                  <p>Ranked by relevance to your selections.</p>
                </div>
                <div className="collection-grid">
                  {results.map((result, index) => (
                    <FragranceCard
                      featured={index === 0}
                      fragrance={result.fragrance}
                      key={result.fragrance.id}
                      onDetail={() => view(result.fragrance)}
                      recommendation={result.match}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="discover-state">
                <h2>No match found</h2>
                <p>None of your fragrances match those preferences. Try another combination.</p>
              </div>
            ))}
        </section>
      </main>
    </>
  );
}

function Help({
  go,
  askSampleReset,
}: {
  go: (screen: Screen) => void;
  askSampleReset: () => void;
}) {
  const steps = [
    ["Add a fragrance", "Tap “Add Fragrance” and fill in the details about your fragrance."],
    [
      "View fragrance details",
      "Tap a fragrance in your collection or choose “Show Details” to see more information.",
    ],
    [
      "Remove a fragrance",
      "From the fragrance details page, tap “Remove” and confirm to delete it.",
    ],
    [
      "Edit a fragrance",
      "Open a fragrance’s details and choose “Edit Fragrance.” Save your changes, or cancel to keep the original entry.",
    ],
    [
      "Use Cancel to go back",
      "Tap “Cancel” before saving or deleting to return without making the change.",
    ],
    [
      "Search, filter, and sort",
      "Search by name, brand, or notes. Open Filter to choose brand, season, or occasion, then apply or clear your choices. Use Sort by to change the order.",
    ],
    [
      "Find a recommendation",
      "Open Discover, choose a season, an occasion, or both, then tap “Find my fragrance.” Results are ranked by match.",
    ],
    [
      "Understand duplicate warnings",
      "When a fragrance looks like one you already own, return to the form without losing your work, view the existing fragrance, or add a likely match anyway.",
    ],
    ["Open help when needed", "Visit the Help section for instructions and support information."],
  ];

  return (
    <>
      <TopNav active="help" go={go} />
      <main className="page help-page">
        <h1>Help</h1>
        <div className="help-summary">
          Use Scentfolio to save, review, and manage your personal fragrance collection.
        </div>
        <section className="instructions">
          <h2>Step-by-step instructions</h2>
          {steps.map(([title, copy], index) => (
            <div className="instruction" key={title}>
              <span>{index + 1}</span>
              <p>
                <strong>{title}</strong>
                {copy}
              </p>
            </div>
          ))}
        </section>
        <section className="support">
          <h2>Support / contact info</h2>
          <p>If you have questions or need assistance, please reach out at:</p>
          <a href="mailto:support@scentfolio.app">
            <Icon name="mail" /> support@scentfolio.app
          </a>
        </section>
        <section className="sample-reset">
          <h2>Development / demonstration</h2>
          <p>
            Saved collection data is kept in this browser. Reset it only when you want to restore
            the 13 corrected sample fragrances.
          </p>
          <button className="reset-samples-button" onClick={askSampleReset}>
            Reset sample collection
          </button>
        </section>
        <button className="back-to-collection" onClick={() => go("collection")}>
          Back to Collection
        </button>
      </main>
    </>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [fragrances, setFragrances] = useState<Fragrance[]>(loadFragrances);
  const [selected, setSelected] = useState<Fragrance>(INITIAL_FRAGRANCES[0]);
  const [removing, setRemoving] = useState<Fragrance | null>(null);
  const [confirmingSampleReset, setConfirmingSampleReset] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const sampleKey = (fragrance: Pick<Fragrance, "name" | "brand">) =>
    `${fragrance.brand.trim().toLocaleLowerCase()}::${fragrance.name.trim().toLocaleLowerCase()}`;
  const existingSampleKeys = new Set(fragrances.map(sampleKey));
  const missingSamples = INITIAL_FRAGRANCES.filter(
    (fragrance) => !existingSampleKeys.has(sampleKey(fragrance)),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fragrances));
    } catch {
      // State remains functional if browser storage is unavailable or full.
    }
  }, [fragrances]);

  const go = (next: Screen) => {
    if (next === "add" && screen !== "add") setDraft(EMPTY_DRAFT);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const view = (fragrance: Fragrance) => {
    setSelected(fragrance);
    go("detail");
  };

  const removeFragrance = () => {
    if (!removing) return;
    setFragrances((current) => current.filter((item) => item.id !== removing.id));
    setRemoving(null);
    go("collection");
  };

  const addFragrance = (values: Draft) => {
    const newFragrance: Fragrance = {
      ...values,
      id: crypto.randomUUID(),
      bottle: "square",
    };
    setFragrances((current) => [...current, newFragrance]);
    setSelected(newFragrance);
    setDraft(EMPTY_DRAFT);
    go("collection");
  };

  const beginEdit = () => {
    setDraft({
      name: selected.name,
      brand: selected.brand,
      notes: selected.notes,
      season: selected.season,
      occasion: selected.occasion,
    });
    setScreen("edit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const editFragrance = (values: Draft) => {
    const updated: Fragrance = { ...selected, ...values };
    setFragrances((current) =>
      current.map((fragrance) => (fragrance.id === selected.id ? updated : fragrance)),
    );
    setSelected(updated);
    setDraft(EMPTY_DRAFT);
    setScreen("detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loadSamples = () => {
    setFragrances((current) => {
      const existing = new Set(current.map(sampleKey));
      const additions = INITIAL_FRAGRANCES.filter(
        (fragrance) => !existing.has(sampleKey(fragrance)),
      );
      return additions.length > 0 ? [...current, ...additions] : current;
    });
  };

  const resetSampleCollection = () => {
    const correctedSamples = INITIAL_FRAGRANCES.map((fragrance) => ({ ...fragrance }));
    setFragrances(correctedSamples);
    setSelected(correctedSamples[0]);
    setConfirmingSampleReset(false);
    go("collection");
  };

  return (
    <div className="app">
      {screen === "welcome" && <Welcome go={go} />}
      {screen === "collection" && (
        <Collection
          askRemove={setRemoving}
          fragrances={fragrances}
          go={go}
          loadSamples={loadSamples}
          missingSampleCount={missingSamples.length}
          view={view}
        />
      )}
      {screen === "discover" && <Discover fragrances={fragrances} go={go} view={view} />}
      {screen === "add" && (
        <AddFragrance
          draft={draft}
          fragrances={fragrances}
          go={go}
          setDraft={setDraft}
          submitFragrance={addFragrance}
          view={view}
        />
      )}
      {screen === "edit" && (
        <AddFragrance
          draft={draft}
          editing={selected}
          fragrances={fragrances}
          go={go}
          setDraft={setDraft}
          submitFragrance={editFragrance}
          view={view}
        />
      )}
      {screen === "detail" && (
        <Detail
          askRemove={() => setRemoving(selected)}
          edit={beginEdit}
          fragrance={selected}
          go={go}
        />
      )}
      {screen === "help" && <Help askSampleReset={() => setConfirmingSampleReset(true)} go={go} />}
      {removing && (
        <ConfirmRemove
          cancel={() => setRemoving(null)}
          confirm={removeFragrance}
          fragrance={removing}
        />
      )}
      {confirmingSampleReset && (
        <ConfirmSampleReset
          cancel={() => setConfirmingSampleReset(false)}
          confirm={resetSampleCollection}
        />
      )}
    </div>
  );
}
