import { useEffect, useRef, useState } from "react";
import Icon from "../../../shared/components/Icon.jsx";

const PRESETS = [
  {
    id: "bookshop",
    label: "Cozy bookshop",
    prompt: "Create a cozy independent bookshop storefront with category filters and a reading bag",
    steps: [
      "Reading workspace /src/App.jsx",
      "Creating catalog & category filter state",
      "Styling warm paper cards in /src/App.css",
      "Vite HMR updated in 140ms",
    ],
    terminalLog: "$ vite --port 5173\n  VITE v8.4.0  ready in 142 ms\n  ➜  Local:   https://demo.preview.localhost/\n  ✓  hmr update /src/App.jsx (bookshop storefront)",
    files: {
      "src/App.jsx": `import { useState } from "react";

const BOOKS = [
  { id: 1, title: "The Quiet Typeface", tag: "Design", price: "$24" },
  { id: 2, title: "Botanical Patterns", tag: "Craft", price: "$19" },
  { id: 3, title: "Small Systems", tag: "Tech", price: "$28" },
];

export default function App() {
  const [bag, setBag] = useState(1);
  const [filter, setFilter] = useState("All");
  return <BookshopStore books={BOOKS} bag={bag} filter={filter} />;
}`,
      "src/App.css": `.store-card {
  background: #fff;
  border: 1px solid #e7ebe4;
  border-radius: 10px;
  padding: 14px;
}`,
      "package.json": `{
  "name": "meld-bookshop-demo",
  "dependencies": {
    "react": "^19.3.1",
    "tailwindcss": "^4.3.5"
  }
}`,
    },
  },
  {
    id: "studio",
    label: "Design portfolio",
    prompt: "Build a minimal creative studio portfolio with live accent switching",
    steps: [
      "Inspecting /src/App.jsx structure",
      "Adding interactive palette & project showcase",
      "Refining editorial typography",
      "Preview live at demo.preview.localhost",
    ],
    terminalLog: "$ vite --port 5173\n  VITE v8.4.0  ready in 118 ms\n  ✓  hmr update /src/App.jsx (portfolio showcase)\n  ✓  0 warnings · bundle healthy",
    files: {
      "src/App.jsx": `import { useState } from "react";

const ACCENTS = ["#8ab65d", "#4f7a65", "#c07a52"];

export default function App() {
  const [accent, setAccent] = useState(ACCENTS[0]);
  return <PortfolioShowcase accent={accent} onAccent={setAccent} />;
}`,
      "src/App.css": `.portfolio-hero {
  font-family: "Manrope", sans-serif;
  letter-spacing: -0.04em;
}`,
      "package.json": `{
  "name": "meld-portfolio-demo",
  "dependencies": {
    "react": "^19.3.1",
    "tailwindcss": "^4.3.5"
  }
}`,
    },
  },
  {
    id: "pricing",
    label: "SaaS pricing",
    prompt: "Design a clean SaaS pricing toggle with monthly and annual plans",
    steps: [
      "Reading /src/App.jsx",
      "Building billing cycle toggle & tier cards",
      "Adding savings badge & focus states",
      "Vite HMR updated in 95ms",
    ],
    terminalLog: "$ vite --port 5173\n  VITE v8.4.0  ready in 126 ms\n  ✓  hmr update /src/App.jsx (pricing tiers)\n  ✓  build verified",
    files: {
      "src/App.jsx": `import { useState } from "react";

export default function App() {
  const [annual, setAnnual] = useState(true);
  const starter = annual ? 14 : 18;
  const studio = annual ? 32 : 42;
  return <PricingGrid annual={annual} starter={starter} studio={studio} />;
}`,
      "src/App.css": `.pricing-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}`,
      "package.json": `{
  "name": "meld-pricing-demo",
  "dependencies": {
    "react": "^19.3.1",
    "tailwindcss": "^4.3.5"
  }
}`,
    },
  },
];

const WORKFLOW_STEPS = [
  {
    id: "describe",
    num: "01",
    title: "Describe your interface",
    summary: "Start from a natural prompt. Meld streams its reasoning and tool actions directly in your studio sidebar.",
    detailTitle: "AI Orchestration Loop",
    detailCode: `POST /api/ai/invoke
event: tool -> read_file("/src/App.jsx")
event: tool -> update_files(["src/App.jsx", "src/App.css"])
event: final -> "Updated layout and interactive state."`,
    badge: "SSE Stream · LangGraph Agent",
  },
  {
    id: "sandbox",
    num: "02",
    title: "Isolated Node 22 sandbox",
    summary: "Every project runs inside its own container with a live file tree, sync agent, and WebSocket bash terminal.",
    detailTitle: "Live Container Runtime",
    detailCode: `sandbox://node-22-vite-react
├── src/App.jsx        (synced)
├── src/App.css        (hmr ready)
└── socket.io          (bash connected)`,
    badge: "Per-Project Pod · Live File Sync",
  },
  {
    id: "ship",
    num: "03",
    title: "Inspect & preview instantly",
    summary: "Switch seamlessly between the live preview iframe, read-only source explorer, and full-screen shareable preview URL.",
    detailTitle: "Instant Preview Routing",
    detailCode: `https://<sandboxId>.preview.localhost
status: 200 OK · Vite HMR active
terminal: npm run build -> dist/ ready in 1.1s`,
    badge: "Zero Setup · Instant URL",
  },
];

const CAPABILITIES = [
  {
    icon: "spark",
    title: "Streaming AI Copilot",
    description: "Watch file reads, edits, and build steps unfold live in the activity feed instead of waiting blindly.",
  },
  {
    icon: "layers",
    title: "Real Project File Tree",
    description: "Browse grouped folders and inspect every updated React, CSS, and config file in one click.",
  },
  {
    icon: "terminal",
    title: "Interactive Bash Terminal",
    description: "Run commands directly inside your sandbox container over a persistent Socket.IO terminal session.",
  },
  {
    icon: "eye",
    title: "One-Click Live Preview",
    description: "Test responsive views inline or pop out your live preview URL in a dedicated browser tab.",
  },
];

function buildCustomPreset(promptText) {
  const cleanTitle = promptText.trim().slice(0, 42) || "Custom Workspace Idea";
  return {
    id: "custom",
    label: "Custom prompt",
    prompt: promptText.trim(),
    steps: [
      "Parsing prompt requirements",
      "Scaffolding component in /src/App.jsx",
      "Applying responsive styles in /src/App.css",
      "Vite HMR updated in 110ms",
    ],
    terminalLog: `$ meld generate "${cleanTitle}"\n  ✓  updated /src/App.jsx\n  ✓  hmr update complete in 110ms`,
    files: {
      "src/App.jsx": `export default function App() {
  return (
    <main className="custom-app">
      <span className="pill">GENERATED PREVIEW</span>
      <h2>${cleanTitle.replace(/"/g, "'")}</h2>
      <p>Built live inside an isolated Node.js 22 sandbox.</p>
    </main>
  );
}`,
      "src/App.css": `.custom-app {
  padding: 20px;
  border-radius: 12px;
  background: #ffffff;
}`,
      "package.json": PRESETS[0].files["package.json"],
    },
  };
}

function InteractivePreview({ presetId, customPrompt }) {
  const [bagCount, setBagCount] = useState(1);
  const [bookFilter, setBookFilter] = useState("All");
  const [portfolioAccent, setPortfolioAccent] = useState("#8ab65d");
  const [annualBilling, setAnnualBilling] = useState(true);
  const [customClicks, setCustomClicks] = useState(0);

  if (presetId === "bookshop") {
    const books = [
      { title: "The Quiet Typeface", tag: "Design", price: "$24" },
      { title: "Botanical Patterns", tag: "Craft", price: "$19" },
      { title: "Small Systems", tag: "Tech", price: "$28" },
    ];
    const visible = bookFilter === "All" ? books : books.filter((b) => b.tag === bookFilter);
    return (
      <div className="sim-preview-app">
        <div className="sim-app-top">
          <strong>Paperleaf Books</strong>
          <span className="sim-bag-pill">Bag ({bagCount})</span>
        </div>
        <div className="sim-filter-row">
          {["All", "Design", "Craft", "Tech"].map((tag) => (
            <button
              key={tag}
              type="button"
              className={`sim-chip ${bookFilter === tag ? "active" : ""}`}
              onClick={() => setBookFilter(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        <div className="sim-card-list">
          {visible.map((book) => (
            <div className="sim-book-card" key={book.title}>
              <div>
                <strong>{book.title}</strong>
                <small>{book.tag} · {book.price}</small>
              </div>
              <button type="button" onClick={() => setBagCount((c) => c + 1)}>+ Add</button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (presetId === "studio") {
    return (
      <div className="sim-preview-app">
        <div className="sim-app-top">
          <strong>North &amp; Alder Studio</strong>
          <div className="sim-swatch-row">
            {["#8ab65d", "#4f7a65", "#c07a52"].map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Switch accent ${color}`}
                className={`sim-swatch ${portfolioAccent === color ? "active" : ""}`}
                style={{ backgroundColor: color }}
                onClick={() => setPortfolioAccent(color)}
              />
            ))}
          </div>
        </div>
        <div className="sim-portfolio-banner" style={{ borderColor: portfolioAccent }}>
          <span className="sim-accent-tag" style={{ color: portfolioAccent }}>SELECTED WORKS</span>
          <h4>Digital craft for thoughtful brands.</h4>
          <p>Click the swatches above to test live theme tokens inside the preview.</p>
        </div>
      </div>
    );
  }

  if (presetId === "pricing") {
    return (
      <div className="sim-preview-app">
        <div className="sim-app-top">
          <strong>Studio Plans</strong>
          <button
            type="button"
            className="sim-toggle-pill"
            onClick={() => setAnnualBilling((prev) => !prev)}
          >
            {annualBilling ? "Annual · Save 22%" : "Monthly billing"}
          </button>
        </div>
        <div className="sim-pricing-grid">
          <div className="sim-price-card">
            <small>Starter</small>
            <strong>${annualBilling ? 14 : 18}<span>/mo</span></strong>
            <span>3 active sandboxes</span>
          </div>
          <div className="sim-price-card featured">
            <small>Pro Studio</small>
            <strong>${annualBilling ? 32 : 42}<span>/mo</span></strong>
            <span>Unlimited previews</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sim-preview-app">
      <div className="sim-app-top">
        <strong>Live Custom Preview</strong>
        <span className="sim-bag-pill">HMR Ready</span>
      </div>
      <div className="sim-portfolio-banner">
        <span className="sim-accent-tag">PROMPT OUTPUT</span>
        <h4>{customPrompt || "Custom Interactive Prototype"}</h4>
        <p>Interactive state counter inside your simulated preview: {customClicks} clicks.</p>
        <button type="button" className="sim-inline-btn" onClick={() => setCustomClicks((c) => c + 1)}>
          Test interaction ({customClicks})
        </button>
      </div>
    </div>
  );
}

export default function LandingPage({ isAuthenticated, onNavigate }) {
  const [activePreset, setActivePreset] = useState(PRESETS[0]);
  const [promptInput, setPromptInput] = useState(PRESETS[0].prompt);
  const [activeTab, setActiveTab] = useState("preview");
  const [selectedFile, setSelectedFile] = useState("src/App.jsx");
  const [building, setBuilding] = useState(false);
  const [visibleSteps, setVisibleSteps] = useState(PRESETS[0].steps.length);
  const [terminalText, setTerminalText] = useState(PRESETS[0].terminalLog);
  const [terminalInput, setTerminalInput] = useState("");
  const [activeWorkflowId, setActiveWorkflowId] = useState(WORKFLOW_STEPS[0].id);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const runSimulation = (nextPreset) => {
    clearTimers();
    setActivePreset(nextPreset);
    setPromptInput(nextPreset.prompt);
    setSelectedFile("src/App.jsx");
    setBuilding(true);
    setVisibleSteps(1);
    setTerminalText(`$ meld run "${nextPreset.label.toLowerCase()}"\n  ⏳ Applying prompt changes…`);

    nextPreset.steps.forEach((_, index) => {
      if (index === 0) return;
      const timerId = window.setTimeout(() => {
        setVisibleSteps(index + 1);
        if (index === nextPreset.steps.length - 1) {
          setBuilding(false);
          setTerminalText(nextPreset.terminalLog);
        }
      }, index * 320);
      timersRef.current.push(timerId);
    });
  };

  const handlePromptSubmit = (event) => {
    event.preventDefault();
    const trimmed = promptInput.trim();
    if (!trimmed) return;
    const matched = PRESETS.find((preset) => preset.prompt.toLowerCase() === trimmed.toLowerCase());
    runSimulation(matched || buildCustomPreset(trimmed));
  };

  const handleMiniTerminal = (event) => {
    event.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;
    setTerminalInput("");
    if (cmd === "clear") {
      setTerminalText("$ ");
      return;
    }
    if (cmd === "ls") {
      setTerminalText((prev) => `${prev}\n$ ls\nsrc/  package.json  index.html`);
      return;
    }
    if (cmd === "npm run build") {
      setTerminalText((prev) => `${prev}\n$ npm run build\n✓ 42 modules transformed · built in 890ms`);
      return;
    }
    setTerminalText((prev) => `${prev}\n$ ${cmd}\n✓ executed in sandbox demo (try: ls, npm run build, clear)`);
  };

  const activeWorkflow = WORKFLOW_STEPS.find((step) => step.id === activeWorkflowId) || WORKFLOW_STEPS[0];

  return (
    <div className="landing-page">
      <div className="landing-orbit landing-orbit-one" aria-hidden="true" />
      <div className="landing-orbit landing-orbit-two" aria-hidden="true" />

      <header className="landing-nav">
        <a
          className="brand"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onNavigate("/");
          }}
        >
          <span className="brand-mark"><Icon name="spark" size={19} /></span>
          meld<span className="brand-period">.</span>
        </a>

        <nav className="landing-nav-links" aria-label="Primary">
          <a href="#playground">Playground</a>
          <a href="#workflow">Workflow</a>
          <a href="#capabilities">Features</a>
        </nav>

        <div className="landing-nav-actions">
          {isAuthenticated ? (
            <button className="landing-primary-btn" type="button" onClick={() => onNavigate("/projects")}>
              <span>Open workspace</span>
              <Icon name="arrowRight" size={15} />
            </button>
          ) : (
            <>
              <button className="landing-ghost-btn" type="button" onClick={() => onNavigate("/auth")}>
                Sign in
              </button>
              <button className="landing-primary-btn" type="button" onClick={() => onNavigate("/auth")}>
                <span>Get started</span>
                <Icon name="arrowRight" size={15} />
              </button>
            </>
          )}
        </div>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <div className="welcome-kicker">
              <span className="kicker-line" />
              AI-NATIVE FRONTEND WORKSPACE
            </div>
            <h1>
              Build real web apps, <span>one prompt</span> at a time.
            </h1>
            <p className="landing-hero-lead">
              Describe what you want to create, watch Meld edit React &amp; Tailwind files inside an isolated Node.js 22 sandbox, inspect code, and ship from a live preview URL.
            </p>

            <div className="landing-hero-ctas">
              <button
                className="start-button landing-cta-main"
                type="button"
                onClick={() => onNavigate(isAuthenticated ? "/projects" : "/auth")}
              >
                <span>{isAuthenticated ? "Open your projects" : "Start building free"}</span>
                <Icon name="arrowRight" size={17} />
              </button>
              <a className="landing-secondary-btn" href="#playground">
                <Icon name="play" size={14} />
                <span>Try interactive demo</span>
              </a>
            </div>

            <div className="landing-trust-pills">
              <span><Icon name="check" size={13} /> Isolated Node 22 containers</span>
              <span><Icon name="check" size={13} /> Live Vite HMR preview</span>
              <span><Icon name="check" size={13} /> Built-in bash terminal</span>
            </div>
          </div>

          <section className="landing-playground" id="playground" aria-label="Interactive Meld studio playground">
            <div className="playground-topbar">
              <div className="playground-dots" aria-hidden="true">
                <span /><span /><span />
              </div>
              <span className="playground-url">meld.studio / interactive-demo</span>
              <span className="playground-status">
                <span className="status-dot" />
                {building ? "Building…" : "Sandbox ready"}
              </span>
            </div>

            <div className="playground-promptbar">
              <div className="playground-presets">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`preset-chip ${activePreset.id === preset.id ? "active" : ""}`}
                    onClick={() => runSimulation(preset)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <form className="playground-input-form" onSubmit={handlePromptSubmit}>
                <Icon name="spark" size={14} />
                <input
                  aria-label="Try a prompt in the interactive demo"
                  value={promptInput}
                  onChange={(event) => setPromptInput(event.target.value)}
                  placeholder="Describe an app to preview…"
                />
                <button type="submit" disabled={!promptInput.trim()}>
                  Run
                </button>
              </form>
            </div>

            <div className="playground-grid">
              <div className="playground-files">
                <div className="playground-pane-label">FILES</div>
                {Object.keys(activePreset.files).map((file) => (
                  <button
                    key={file}
                    type="button"
                    className={`playground-file-btn ${selectedFile === file ? "active" : ""}`}
                    onClick={() => {
                      setSelectedFile(file);
                      setActiveTab("code");
                    }}
                  >
                    <Icon name="file" size={13} />
                    <span>{file}</span>
                  </button>
                ))}
                <div className="playground-log">
                  <div className="playground-pane-label">AGENT LOG</div>
                  {activePreset.steps.slice(0, visibleSteps).map((step, index) => (
                    <div className="playground-log-line" key={`${step}-${index}`}>
                      <Icon name="check" size={11} />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="playground-stage">
                <div className="playground-stage-tabs">
                  <button
                    type="button"
                    className={activeTab === "preview" ? "active" : ""}
                    onClick={() => setActiveTab("preview")}
                  >
                    <Icon name="eye" size={14} /> Preview
                  </button>
                  <button
                    type="button"
                    className={activeTab === "code" ? "active" : ""}
                    onClick={() => setActiveTab("code")}
                  >
                    <Icon name="code" size={14} /> Code
                  </button>
                  <span className="playground-file-pill">{selectedFile}</span>
                </div>

                <div className="playground-canvas">
                  {activeTab === "preview" ? (
                    <InteractivePreview presetId={activePreset.id} customPrompt={activePreset.prompt} />
                  ) : (
                    <pre className="playground-code"><code>{activePreset.files[selectedFile]}</code></pre>
                  )}
                </div>

                <div className="playground-terminal">
                  <pre>{terminalText}</pre>
                  <form onSubmit={handleMiniTerminal}>
                    <span>$</span>
                    <input
                      aria-label="Try demo terminal command"
                      value={terminalInput}
                      onChange={(event) => setTerminalInput(event.target.value)}
                      placeholder="Try typing: ls or npm run build"
                    />
                  </form>
                </div>
              </div>
            </div>
          </section>
        </section>

        <section className="landing-workflow" id="workflow">
          <div className="section-heading">
            <div className="welcome-kicker"><span className="kicker-line" /> HOW MELD WORKS</div>
            <h2>From prompt to running container in seconds.</h2>
          </div>

          <div className="workflow-grid">
            <div className="workflow-steps" role="tablist" aria-label="Workflow steps">
              {WORKFLOW_STEPS.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={activeWorkflow.id === step.id}
                  className={`workflow-step-card ${activeWorkflow.id === step.id ? "active" : ""}`}
                  onClick={() => setActiveWorkflowId(step.id)}
                >
                  <span className="workflow-num">{step.num}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.summary}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="workflow-inspector">
              <div className="inspector-head">
                <strong>{activeWorkflow.detailTitle}</strong>
                <span>{activeWorkflow.badge}</span>
              </div>
              <pre><code>{activeWorkflow.detailCode}</code></pre>
              <div className="inspector-foot">
                <span>Ready to try it on a real Node.js 22 container?</span>
                <button type="button" onClick={() => onNavigate(isAuthenticated ? "/projects" : "/auth")}>
                  Launch studio <Icon name="arrowRight" size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-capabilities" id="capabilities">
          <div className="section-heading">
            <div className="welcome-kicker"><span className="kicker-line" /> BUILT FOR BUILDERS</div>
            <h2>Everything inside one focused studio.</h2>
          </div>

          <div className="capabilities-grid">
            {CAPABILITIES.map((item) => (
              <article className="capability-card" key={item.title}>
                <div className="capability-icon"><Icon name={item.icon} size={18} /></div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-cta-banner">
          <div>
            <div className="welcome-kicker"><span className="kicker-line" /> START BUILDING</div>
            <h2>Your next frontend project is one prompt away.</h2>
            <p>Create an account or sign in to open your private sandbox dashboard.</p>
          </div>
          <div className="cta-banner-actions">
            <button
              className="start-button"
              type="button"
              onClick={() => onNavigate(isAuthenticated ? "/projects" : "/auth")}
            >
              <span>{isAuthenticated ? "Go to projects" : "Continue with Google"}</span>
              <Icon name="arrowRight" size={17} />
            </button>
          </div>
        </section>
      </main>

      <footer className="welcome-footer landing-footer">
        <span>Made for the curious.</span>
        <span className="footer-pip" />
        <span>Built one prompt at a time.</span>
      </footer>
    </div>
  );
}
