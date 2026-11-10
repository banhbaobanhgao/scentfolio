import { useEffect, useState, type FormEvent, type ReactNode } from "react";

type Screen = "welcome" | "collection" | "add" | "detail" | "help";

type Fragrance = {
  id: string;
  name: string;
  brand: string;
  notes: string;
  season: string;
  occasion: string;
  bottle: "oval" | "square" | "tall";
};

type Draft = Omit<Fragrance, "id" | "bottle">;

const INITIAL_FRAGRANCES: Fragrance[] = [
  {
    id: "sample-philosykos",
    name: "Philosykos",
    brand: "Diptyque",
    notes: "Green fig, soft woods",
    season: "Spring / Summer",
    occasion: "Daytime",
    bottle: "oval",
  },
  {
    id: "sample-by-the-fireplace",
    name: "By the Fireplace",
    brand: "Maison Margiela",
    notes: "Smoke, chestnut, vanilla",
    season: "Fall / Winter",
    occasion: "Evening",
    bottle: "tall",
  },
];

const EMPTY_DRAFT: Draft = {
  name: "",
  brand: "",
  notes: "",
  season: "Spring",
  occasion: "Everyday",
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
  large = false,
}: {
  variant?: Fragrance["bottle"];
  label?: string;
  large?: boolean;
}) {
  if (variant === "oval") {
    return (
      <svg
        aria-label={`${label} fragrance bottle illustration`}
        className={`bottle-art ${large ? "large" : ""}`}
        viewBox="0 0 210 250"
      >
        <ellipse cx="105" cy="235" rx="71" ry="6" fill="#d7d5ce" opacity=".5" />
        <path d="M83 39V20h44v19" />
        <rect x="77" y="8" width="56" height="24" rx="2" className="dark-cap" />
        <path d="M64 56c-14 10-24 32-24 62v81c0 24 12 36 36 36h58c24 0 36-12 36-36v-81c0-30-10-52-24-62-12-8-28-10-41-10s-29 2-41 10Z" />
        <path d="M72 67c-10 9-16 27-16 52v76c0 15 7 23 22 23h54c15 0 22-8 22-23v-76c0-25-6-43-16-52" />
        <ellipse cx="105" cy="136" rx="37" ry="57" />
        <ellipse cx="105" cy="136" rx="30" ry="48" />
        <text x="105" y="126" textAnchor="middle">
          DIP
        </text>
        <text x="105" y="145" textAnchor="middle">
          TY
        </text>
        <text x="105" y="164" textAnchor="middle">
          QUE
        </text>
      </svg>
    );
  }

  if (variant === "tall") {
    return (
      <svg
        aria-label={`${label} fragrance bottle illustration`}
        className={`bottle-art ${large ? "large" : ""}`}
        viewBox="0 0 210 250"
      >
        <ellipse cx="105" cy="236" rx="65" ry="6" fill="#d7d5ce" opacity=".5" />
        <path d="M86 42V20h38v22M79 49h52" />
        <rect x="92" y="6" width="26" height="20" rx="2" />
        <path d="M58 66 79 50h52l21 16v159H58Z" />
        <path d="M58 66h94M69 78h72v133H69Z" />
        <rect x="78" y="102" width="54" height="76" rx="2" />
        <text x="105" y="129" textAnchor="middle">
          REPLICA
        </text>
        <text className="tiny" x="105" y="148" textAnchor="middle">
          Maison Margiela
        </text>
        <text className="tiny" x="105" y="163" textAnchor="middle">
          PARIS
        </text>
      </svg>
    );
  }

  return (
    <svg
      aria-label={`${label} fragrance bottle illustration`}
      className={`bottle-art ${large ? "large" : ""}`}
      viewBox="0 0 210 250"
    >
      <ellipse cx="105" cy="236" rx="68" ry="6" fill="#d7d5ce" opacity=".5" />
      <rect x="75" y="10" width="60" height="34" rx="3" />
      <path d="M88 44v24M122 44v24" />
      <rect x="45" y="68" width="120" height="165" rx="15" />
      <rect x="54" y="77" width="102" height="147" rx="10" />
      <rect x="76" y="112" width="58" height="72" rx="2" />
      <text className="monogram" x="105" y="150" textAnchor="middle">
        {label.slice(0, 2).toUpperCase()}
      </text>
      <path d="M94 164h22" />
    </svg>
  );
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
  active?: "collection" | "add" | "help";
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
}: {
  fragrance: Fragrance;
  onDetail: () => void;
  onRemove: () => void;
}) {
  return (
    <article className="fragrance-card">
      <div className="card-art">
        <BottleArt label={fragrance.name} variant={fragrance.bottle} />
      </div>
      <div className="card-copy">
        <h2>{fragrance.name}</h2>
        <p className="brand">{fragrance.brand}</p>
        <p className="notes">{fragrance.notes}</p>
        <div className="card-rule" />
      </div>
      <div className="card-actions">
        <button onClick={onDetail}>Show Details</button>
        <button onClick={onRemove}>Remove</button>
      </div>
    </article>
  );
}

function Collection({
  fragrances,
  go,
  view,
  askRemove,
}: {
  fragrances: Fragrance[];
  go: (screen: Screen) => void;
  view: (fragrance: Fragrance) => void;
  askRemove: (fragrance: Fragrance) => void;
}) {
  return (
    <>
      <TopNav active="collection" go={go} title="Collection" />
      <main className="page collection-page">
        <PrimaryButton className="add-wide" onClick={() => go("add")}>
          <Icon name="plus" size={21} /> Add Fragrance
        </PrimaryButton>
        {fragrances.length > 0 ? (
          <div className="collection-grid">
            {fragrances.map((fragrance) => (
              <FragranceCard
                fragrance={fragrance}
                key={fragrance.id}
                onDetail={() => view(fragrance)}
                onRemove={() => askRemove(fragrance)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <BottleArt />
            <h1>Your archive is quiet</h1>
            <p>Add a fragrance to begin your personal collection.</p>
            <PrimaryButton onClick={() => go("add")}>Add your first fragrance</PrimaryButton>
          </div>
        )}
        <button className="secondary-add" onClick={() => go("add")}>
          Secondary add fragrance link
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

function AddFragrance({
  draft,
  setDraft,
  go,
  addFragrance,
}: {
  draft: Draft;
  setDraft: (draft: Draft) => void;
  go: (screen: Screen) => void;
  addFragrance: (draft: Draft) => void;
}) {
  const [error, setError] = useState("");
  const update = (key: keyof Draft, value: string) => setDraft({ ...draft, [key]: value });
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("Please enter a fragrance name.");
      return;
    }

    setError("");
    addFragrance(draft);
  };

  return (
    <>
      <TopNav active="add" go={go} />
      <main className="page form-page">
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
          <Field label="Season">
            <select onChange={(event) => update("season", event.target.value)} value={draft.season}>
              <option>Spring</option>
              <option>Summer</option>
              <option>Fall</option>
              <option>Winter</option>
              <option>Spring / Summer</option>
              <option>Fall / Winter</option>
            </select>
          </Field>
          <Field label="Occasion">
            <select
              onChange={(event) => update("occasion", event.target.value)}
              value={draft.occasion}
            >
              <option>Everyday</option>
              <option>Daytime</option>
              <option>Evening</option>
              <option>Work</option>
              <option>Formal</option>
              <option>Casual</option>
            </select>
          </Field>
          <div className="form-actions">
            <button
              onClick={() => {
                setDraft(EMPTY_DRAFT);
                go("collection");
              }}
              type="button"
            >
              Cancel
            </button>
            <PrimaryButton type="submit">Save Fragrance</PrimaryButton>
          </div>
        </form>
      </main>
    </>
  );
}

function Detail({
  fragrance,
  go,
  askRemove,
}: {
  fragrance: Fragrance;
  go: (screen: Screen) => void;
  askRemove: () => void;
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
            <BottleArt large label={fragrance.name} variant={fragrance.bottle} />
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
              <button onClick={() => go("collection")}>Show Less</button>
              <PrimaryButton onClick={askRemove}>Remove</PrimaryButton>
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

function Help({ go }: { go: (screen: Screen) => void }) {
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
      "Use Cancel to go back",
      "Tap “Cancel” before saving or deleting to return without making the change.",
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
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);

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

  return (
    <div className="app">
      {screen === "welcome" && <Welcome go={go} />}
      {screen === "collection" && (
        <Collection askRemove={setRemoving} fragrances={fragrances} go={go} view={view} />
      )}
      {screen === "add" && (
        <AddFragrance addFragrance={addFragrance} draft={draft} go={go} setDraft={setDraft} />
      )}
      {screen === "detail" && (
        <Detail askRemove={() => setRemoving(selected)} fragrance={selected} go={go} />
      )}
      {screen === "help" && <Help go={go} />}
      {removing && (
        <ConfirmRemove
          cancel={() => setRemoving(null)}
          confirm={removeFragrance}
          fragrance={removing}
        />
      )}
    </div>
  );
}
