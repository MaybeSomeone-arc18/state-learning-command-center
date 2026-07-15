# 🎯 State Learning Command Center (SLCC)

> **A decision-support platform that transforms static ASER reports into prioritized, budget-tracked, closed-loop interventions — so State Education Officers spend minutes deciding, not hours digging.**

---

## 🚨 The Problem

**Who is affected:** State Education Officers (SEOs) — officials responsible for the learning health of hundreds of thousands of students across an entire state.

**The pain point:** Every year, the ASER (Annual Status of Education Report) tells an SEO that *"43% of Grade 3 students in Bihar cannot read a simple paragraph."* But it stops there. There is no ranked action list, no cost model, no accountability chain, and no way to track whether anything was done about it. The SEO is left exporting CSVs, building spreadsheets, and guessing at priorities while the academic year runs out.

**The business consequence:** Scarce public education budgets — in this prototype, ₹20 Lakhs per cycle — are deployed reactively or not at all. Learning gaps that could have been closed in one cycle compound into structural failures by the next. Without a closed-loop system, there is no proof that any intervention was ever launched, reviewed, or completed.

---

## ✨ Product Features

### 1. Priority Action Queue

The home screen of the SLCC is not a dashboard of charts — it is a ranked to-do list for the SEO's most urgent decision.

On load, a client-side rule engine clusters the raw ASER dataset by `State × Grade × Assessment`, sorts by severity (highest deficit percentage first), and cross-checks whether any active intervention already exists for that cluster. The result is an auto-generated **Priority #1 card** that surfaces the single worst unaddressed gap in the state, complete with a computed severity badge, a derivation of the State Health Score, and a live budget remaining widget.

**Why it matters:** An SEO managing thousands of schools cannot determine priority from a spreadsheet. This feature eliminates analysis paralysis by making the highest-leverage action inescapably obvious.

### 2. Intervention Planner (Simulation Engine)

When an SEO clicks into a risk cluster, they enter a **strategy simulation matrix** — not a form. The planner presents up to 4 pre-built pedagogical strategies (e.g., *Teacher Reading Circles* at ₹6L, *Foundational Numeracy Camp* at ₹8L) filtered by the selected assessment type.

For each strategy, the planner renders live projections:
- **Expected deficit after intervention:** `baseline% → reduced%` (computed from the strategy's configured `reduction` coefficient)
- **Projected State Health Score impact:** `current → current + floor(reduction / 5)`
- **Post-launch budget remaining**

A duplicate-check guard prevents the same strategy from being applied to the same gap twice. Clicking *Commit Resources & Launch* creates a `draft` record in the intervention pipeline and redirects to the Tracker.

**Why it matters:** It replaces a multi-day internal approval process with a 90-second simulation that gives the SEO quantified ROI *before* they commit a single rupee.

### 3. Intervention Tracker (Kanban Pipeline)

Every intervention that exits the Planner enters a 4-stage Kanban pipeline: **Draft → Approved → Running → Completed**. The Tracker also surfaces an automatic **Needs Attention** alert rail for any initiative that is overdue for review (`reviewDate < now`) or has been sitting in `draft` without a decision.

The SEO operates an **executive decision panel** on each card: Approve & Deploy, Request Changes (with a logged reason), or Reject. Rejection is non-destructive — the budget is instantly refunded to the remaining balance via derived state: `budgetRemaining = TOTAL_BUDGET - usedBudget`. A separate **Financial Ledger** provides a timestamped, chronological audit trail of every `Reserved` and `Deducted` transaction.

**Why it matters:** This is the accountability layer that most education platforms lack entirely. Without it, interventions die in the "planning" phase with no paper trail. The SLCC makes it impossible for a draft to go stale unnoticed.

---

## 🤖 Practical AI Integration

The SLCC implements **rule-based AI reasoning** — deterministic, auditable, and explainable. No black boxes.

| Feature | AI Logic |
|---|---|
| **Priority #1 Auto-Selection** | Sorts all `State-Grade-Assessment` clusters by severity, filters out those with active interventions, and surfaces the top result with a machine-generated rationale (e.g., *"Deficit has increased 12% YoY; no active intervention exists for Grade 5"*). |
| **AI Confidence Score** | Each pedagogical strategy carries a `confidence` value (75%–91%), rendered in the Planner to signal how well-evidenced each approach is. |
| **Health Score Engine** | A pure function (`calculateBaseHealthScore`) derives a 0–100 score from the severity density of the raw dataset, then adds bonus points for every running/completed intervention: `+floor(strategy.reduction / 5)` per initiative. The score is **live** — it moves when the SEO takes action. |
| **AI Prioritization Explanation** | The Risk Detail workspace renders a structured explanation of *why* a gap was prioritized, citing ASER trend data, monthly assessment signals, principal notes, and attendance figures — mimicking the output of a future LLM reasoning chain. |
| **Principal Notes (AI Summary)** | The Intervention Detail workspace renders a contextual, gap-aware summary that demonstrates where LLM-summarized qualitative telemetry would be injected. |

> **Engineering honesty:** The current prototype is entirely deterministic and client-side. No external LLM APIs are called. The AI surfaces are designed as **integration points** — the data contracts are in place; the model endpoint is not yet wired.

---

## 📊 Success Metrics

| Metric | Measurement | Target |
|---|---|---|
| **Time-to-Plan** | Time from opening the app to committing a new intervention | < 18 minutes (vs. 4+ hours manually) |
| **Intervention Coverage Rate** | % of "Critical" deficit clusters with at least one active intervention | > 70% by end of quarter |
| **Budget Deployment Rate** | % of the ₹20L annual allocation actively committed to Running interventions | > 80% (tracking resource underutilization from 14% → 2%) |

---

## 🛠️ Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| **UI Framework** | React 19 (`react`, `react-dom`) | Declarative component model for complex, rapidly-mutating client-side state |
| **State Management** | Native `useState` + `useMemo` | Centralized `appState` prop-drilling eliminates Redux overhead; `useMemo` gates expensive cluster aggregations |
| **Routing** | Custom history-stack router | `navigate()` pushes to a `history` array; `navigateBack()` pops it — nested deep-links without a routing library |
| **Icons** | `lucide-react ^1.24.0` | Consistent, lightweight SVG icon set |
| **Styling** | Vanilla CSS (`index.css`) | Strict design token system (spacing, shadows, status colors) for an "executive briefing" aesthetic, no UI library |
| **Build & Dev Server** | Vite 8 + `@vitejs/plugin-react` | Sub-second HMR; `npm run dev` starts the server instantly |
| **Data Pipeline** | Node.js ESM (`process_csv.mjs`) + `papaparse ^5.5.4` | Transforms raw CSV to structured JSON at build time |
| **Testing** | Vitest + `@testing-library/react` + jsdom | Component render tests without a real browser environment |
| **Linting** | oxlint | Fast Rust-based linter, configured via `.oxlintrc.json` |

---

## 🚀 Getting Started

```bash
# 1. Clone the repository
git clone <repository_url>
cd flexera_prototype

# 2. Install all dependencies (React 19, Vite, Vitest, oxlint, lucide-react)
npm install

# 3. Start the development server (hot module replacement enabled)
npm run dev
```

The app will be available at `http://localhost:5173` by default.

```bash
# Optional: Regenerate the operational dataset from the raw CSV
node scripts/process_csv.mjs

# Optional: Run component render tests
npx vitest

# Optional: Lint the codebase
npm run lint

# Optional: Build the production bundle
npm run build
```

---

## 🗂️ Data Methodology

The operational dataset (`src/data/full_aser.json`) is generated by `scripts/process_csv.mjs` from the raw combined ASER CSV (`aser_combined_final.csv`). The following rules and assumptions govern the transformation:

**Source Schema (12 columns):**
`report_year`, `report_type`, `state`, `grade`, `gender`, `school_type`, `assessment_type`, `skill_level`, `percentage`, `sample_size`, `area_type`, `source`

**Filtering & Transformation Rules:**

1. **Scope:** Retains all rows across all years, states, grades, assessment types, and skill levels to preserve the full diagnostic picture.
2. **Missing Data:** Rows where `percentage` is empty, `"NA"`, or non-numeric are **silently dropped** — they represent absent survey entries, not zero performance.
3. **Gender & School Type:** All subdivisions (`Male`, `Female`, `All` / `Government`, `Private`, `All`) are retained. The UI's `aggregateDataClusters()` function groups by `State-Grade-Assessment` and surfaces the **worst-performing** sub-cohort as the cluster headline — ensuring the most severe signal is never masked by an aggregate.
4. **Uniqueness:** Each row is assigned a deterministic ID: `{state}-{year}-{grade}-{assessment}-{skillLevel}-{rowIndex}` for stable React keys.
5. **Display Cap:** The School Risk Explorer renders a maximum of 50 clustered cards at a time to prevent DOM overload on the full 3.4MB dataset.

**Known Limitations:**
- The dataset is a **static JSON file**. Browser refresh resets all pipeline state — no `localStorage` persistence in this version.
- The CSV parser uses a basic `line.split(',')` — commas inside quoted fields in the `source` column may cause column misalignment on rare edge rows.
- All qualitative fields (Principal Notes, attendance figures) are **mocked static strings** demonstrating the UI contract for future LLM-sourced data.

---

## 📁 Repository Structure

```
flexera_prototype/
├── src/
│   ├── data/
│   │   ├── full_aser.json        # 3.4MB operational dataset (generated)
│   │   └── historical_aser.json  # Supplementary historical trend data
│   ├── App.jsx                   # All workspaces, state engine, and router (1,405 lines)
│   ├── index.css                 # Design token system and all component styles
│   └── main.jsx                  # React entry point
├── scripts/
│   └── process_csv.mjs           # Node ESM pipeline: CSV → JSON
├── test-render.test.jsx           # Vitest component render tests
├── .oxlintrc.json                 # Linting configuration
├── package.json
└── vite.config.js
```

---

## 🎬 Demo Walkthrough

1. **Priority Action Queue** → Open the app. Priority #1 auto-selects the worst unaddressed deficit in the dataset. Click **Review** to see the machine-generated rationale.
2. **Risk Detail** → Click **Review Risk Detail**. Read the AI prioritization explanation — ASER trend, monthly assessment, principal report, and attendance signals are all cited.
3. **Intervention Planner** → Click **Open in Intervention Planner**. Select *Library Kits* (₹2L, Low effort). Watch the projected Health Score and remaining budget update live. Click **Commit Resources & Launch**.
4. **Intervention Tracker** → Navigate to the Tracker. Your new initiative appears in the **Draft** column, flagged in the Needs Attention rail. Click the card, open the side panel, and click **Request Changes** with a reason.
5. **Approval → Deployment** → Click **Approve & Deploy**. The card moves to **Running**.
6. **Closing the Loop** → Click **Simulate Monthly Update**. The intervention completes. Navigate to the **Impact Dashboard** and observe the State Health Score permanently increase.

---

## 🗺️ Future Roadmap

- **LLM Recommendation Engine** — Replace hardcoded `STRATEGIES` with a model that ingests historical intervention success rates per state-block to dynamically suggest the highest-probability strategy.
- **Predictive Risk Forecasting** — ML model to flag schools at high risk of dropping below baseline *before* the next ASER cycle.
- **Authentication & RBAC** — Block Education Officers and Principals log in to submit telemetry directly; SEOs retain approval authority.
- **Real-time Database** — Migrate `full_aser.json` to PostgreSQL via a Node/Express backend, enabling cross-session persistence.
- **Live Monthly Assessments** — Replace the *Simulate Monthly Update* button with real school-level telemetry ingestion.

---

*The State Learning Command Center demonstrates that effective Product Engineering is not about rendering charts. It is about understanding the exact moment of friction in a user's workflow — the paralysis between seeing a problem and knowing what to do about it — and building a closed-loop system that drives decisions, enforces accountability, and produces measurable outcomes.*
