# District Learning Command Center (DLCC)

A decision-support platform that transforms static ASER reports into prioritized, trackable, school-level interventions for District Education Officers.

---

## Problem Statement

**District Education Officers** currently have **a massive backlog of unaddressed learning deficits** because **they rely on reactive, static, and disconnected yearly ASER data**, which means **scarce educational budgets are allocated inefficiently and learning gaps compound over time.**

---

## Target User

**Primary User:** District Education Officer (DEO)

The DEO is responsible for the educational health of thousands of students across multiple blocks. 

* **Daily Workflow:** They review reports, allocate budgets, approve interventions, and monitor block-level performance.
* **Pain Points:** They suffer from information overload. When a district has 4,000 failing schools, figuring out *where* to deploy limited resources is paralyzing.
* **Decision Making:** They need actionable intelligence, not just data. They need to know what to fix, how much it will cost, and what the expected return on investment (ROI) is.
* **Why existing ASER reports are insufficient:** ASER provides an excellent diagnostic snapshot, but it is static. It tells a DEO that "43% of Grade 3 students cannot read," but it does not tell them *what to do about it* today, or how to track the progress of interventions over the year.

---

## Why this Product Exists

Historically, educational governance relies heavily on **lagging indicators** (annual standardized test scores). By the time the data is processed, the academic year is over, and the students have moved on. 

This results in highly **manual workflows** where DEOs export CSVs, create spreadsheets, and guess at intervention strategies based on **reactive decision making**.

The DLCC shifts this paradigm by introducing **leading indicators**. By tracking active interventions, budget burn rates, and real-time execution progress, the DLCC allows DEOs to proactively manage the academic recovery lifecycle before the next ASER cycle even begins.

---

## Product Features

### Priority Action Queue
* **Problem Solved:** Overcomes analysis paralysis by automatically surfacing the most critical learning deficits across the district.
* **Inputs:** Raw ASER dataset, historical trends, current active interventions.
* **Outputs:** A ranked, actionable queue of top priorities.
* **User Interaction:** The DEO clicks "Investigate" or "Simulate" to immediately begin crafting a response to the most severe deficits.
* **Business Value:** Saves hours of manual data mining and ensures that the highest-risk schools are not ignored.
* **Engineering Implementation:** Uses a sorting algorithm on the client-side state to aggregate data clusters by severity, filter out gaps that already have active interventions, and generate a dynamic call-to-action.

### School Risk Explorer
* **Problem Solved:** Allows DEOs to dive deep into the data when they need specific diagnostic context.
* **Inputs:** Aggregated state, grade, and subject-level data.
* **Outputs:** Interactive cards showing clustered deficit percentages.
* **User Interaction:** Filters by state, grade, and subject to isolate systemic failures, then clicks into specific clusters for a skill-level breakdown.
* **Business Value:** Provides transparency and builds trust in the system's automated prioritization.
* **Engineering Implementation:** Leverages React's `useMemo` to efficiently filter and cluster raw JSON data into meaningful decision units in real-time without backend latency.

### Intervention Planner
* **Problem Solved:** Evaluates the ROI of an intervention before committing budget.
* **Inputs:** The selected learning gap, available budget, and predefined pedagogical strategies.
* **Outputs:** Projected new baseline deficit, estimated cost, and projected District Health Score impact.
* **User Interaction:** The DEO selects a strategy, views the simulated impact metrics, and commits resources to launch it.
* **Business Value:** Prevents wasteful spending on interventions that do not mathematically move the needle.
* **Engineering Implementation:** Calculates relative reductions dynamically based on the active gap's severity and the chosen strategy's configuration. It strictly guards against duplicate interventions for the same gap.

### Intervention Tracker
* **Problem Solved:** Prevents initiatives from dying in the "implementation phase."
* **Inputs:** Running interventions and status updates.
* **Outputs:** A Kanban-style pipeline tracking Draft, Approved, Running, and Completed interventions.
* **User Interaction:** The DEO uses an executive decision panel to Approve & Deploy, Request Changes (Needs Revision), or Reject initiatives, along with logging reasons.
* **Business Value:** Creates a closed-loop accountability system.
* **Engineering Implementation:** Uses a robust state object containing history arrays, review dates, and dynamic badge rendering. Rejected initiatives instantly refund reserved budgets via derived state calculations.

### Impact Dashboard
* **Problem Solved:** Provides a high-level executive summary of the district's operational health.
* **Inputs:** The aggregated dataset and the current state of the intervention pipeline.
* **Outputs:** A dynamic District Health Score, budget burn down, and active intervention counts.
* **User Interaction:** Passive monitoring and "Simulate Monthly Update" timeline advancement.
* **Business Value:** Offers a quick pulse-check for reporting to state secretaries.
* **Engineering Implementation:** The Health Score is a derived state metric that calculates a baseline from the raw data severity and dynamically adjusts based on the success of completed interventions.

---

## Product Flow

The DLCC operates on a closed-loop system:

**Priority Queue** 
*(AI flags a severe Grade 8 English deficit)* 
↓ 
**School Risk Explorer / Risk Detail** 
*(DEO unpacks the cluster to see specific skill-level failures)* 
↓ 
**Intervention Planner** 
*(DEO models the cost/impact of "Teacher Reading Circles")* 
↓ 
**Intervention Tracker** 
*(DEO formally approves the draft, moving it to Running)* 
↓ 
**Monthly Update** 
*(Time passes; the intervention completes)* 
↓ 
**Impact Dashboard** 
*(The District Health Score automatically increases by 8 points)* 

---

## AI Usage

The DLCC leverages intelligent design principles, mixing implemented rule-based logic with a clear roadmap for generative AI.

### Implemented Logic
* **AI Prioritization Rationale:** A rule-based inference engine that explains *why* an item is #1 in the queue (e.g., checking for lack of existing interventions, trend severity, and affected population).
* **AI Summary of Principal Notes:** Currently implemented as static mocked insights derived from the intervention context to demonstrate how LLM-summarized qualitative feedback (attendance, teacher notes) will be integrated into the dashboard.

### Future Roadmap
* **Future Intervention Recommendation Engine:** An LLM that ingests historical intervention success rates to dynamically suggest the best strategy for a specific school block, rather than relying on hardcoded strategies.
* **Future Forecasting:** Predictive ML models that forecast drop-out rates based on current ASER deficits before the end of the academic year.

> **Note:** The current prototype relies entirely on deterministic, client-side rule engines to simulate AI decision-making. No external LLM APIs are currently called.

---

## System Architecture

The application is built as a highly robust Single Page Application (SPA).

* **Dataset:** The raw ASER data is stored in `full_aser.json`.
* **State Management:** A centralized `appState` object in `App.jsx` handles global navigation (`currentWorkspace`), contextual payloads (`activeGap`, `activeIntervention`), and the intervention pipeline.
* **Filtering & Clustering:** Raw data rows are dynamically grouped into `State-Grade-Assessment` clusters using a global helper function (`aggregateDataClusters`), ensuring UI cards represent meaningful decision units rather than duplicate rows.
* **Health Score Engine:** A pure function that derives the district's health by evaluating the severity density of the raw dataset and modifying it based on completed intervention reductions.
* **Budget Engine:** Calculates `used` and `reserved` budgets strictly from the status of items in the pipeline array. `rejected` interventions instantly release funds.
* **Navigation:** A robust custom router using a history stack allows deep-linking and seamless "Back" button functionality across nested workspaces.

---

## Success Metrics

### Leading Metrics
* **Pipeline Velocity:** The average time an intervention spends in "Draft" before being approved or rejected.
* **Budget Deployment Rate:** The percentage of the allocated budget actively committed to "Running" interventions.
* **Intervention Coverage:** The percentage of "Critical" gaps that have at least one active intervention attached to them.

*Why they matter:* Leading indicators tell the DEO if the administrative machinery is actually working. If budget deployment is 0%, learning outcomes will not improve.

### Lagging Metrics
* **District Health Score:** The composite score derived from the severity of deficits.
* **Actual Deficit Reduction:** The measured change in ASER scores year-over-year.

*Why they matter:* Lagging indicators prove whether the interventions were actually effective pedagogically.

---

## Technology Stack

* **Core Framework:** React 19. React was chosen for its declarative component model and seamless handling of complex, rapidly mutating client-side state.
* **State Management:** React `useState` and `useMemo`. Given the prototype scope, native hooks were sufficient. `useMemo` is heavily leveraged to prevent expensive recalculations of the clustered dataset on every render.
* **Styling:** Vanilla CSS (`index.css`). Vanilla CSS was explicitly chosen to demonstrate total control over the design system, enforcing strict, consistent design tokens (padding, soft shadows, 1px borders) for an "executive briefing" aesthetic without relying on bulky external UI libraries.
* **Build Tooling:** Vite for lightning-fast HMR and production bundling, and Vitest/JSDOM for robust component rendering tests.

---

## Repository Structure

```
flexera_prototype/
├── src/
│   ├── data/
│   │   └── full_aser.json      # Operational dataset
│   ├── App.jsx                 # Core application logic & state engine
│   ├── index.css               # Design system & tokens
│   └── main.jsx                # React entry point
├── scripts/
│   └── process_csv.mjs         # Node script for data pipeline generation
├── test-render.test.jsx        # Vitest integration tests
├── package.json
└── vite.config.js
```

---

## Running Locally

1. **Clone the repository:**
   ```bash
   git clone <repository_url>
   cd flexera_prototype
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Demo Walkthrough

1. **Priority Action Queue:** Open the app. The Priority Action Queue automatically identifies the single worst learning deficit cluster in the dataset and surfaces it as Priority #1.
2. **Review:** Click **Review** on the Priority #1 card to see the AI rationale. Click **Review Risk Detail** to navigate to the School Risk Explorer detail view.
3. **Planning:** Click **Open in Intervention Planner**. Select a strategy (e.g., "Library Kits"). Watch the projected Health Score and Budget update in real-time. Click **Commit Resources & Launch**.
4. **Approval Workflow:** Navigate to the **Intervention Tracker**. Click your newly drafted intervention. In the side panel, click **Request Changes**, enter a reason, and submit. Notice the "Needs Revision" badge appear on the Kanban card.
5. **Deployment:** Click the card again, select **Approve & Deploy**. The card moves to the Running column.
6. **Closing the Loop:** Click **Simulate Monthly Update** at the top of the tracker. Watch the intervention complete, then switch to the **Impact Dashboard** to see the District Health Score permanently increase.

---

## Assignment Requirements Mapping

| Requirement | Implementation |
| :--- | :--- |
| **Defined User** | The District Education Officer (DEO). |
| **Problem Statement** | Explicitly defined in the README; focuses on bridging the gap between static diagnostic data and active remediation. |
| **Named Features** | Priority Action Queue, School Risk Explorer, Intervention Planner, Intervention Tracker, Impact Dashboard. |
| **Working Prototype** | Fully functional React SPA with complex state management, available via `npm run dev`. |
| **Interactive Feature** | The Intervention Planner seamlessly ties into the Tracker pipeline and budget engine. |
| **AI Use Cases** | Implemented rule-based prioritization; roadmapped future LLM recommendation engines. |
| **Success Metrics** | Defined explicitly in the README (Pipeline Velocity, Coverage, Health Score). |
| **Data Pipeline** | `scripts/process_csv.mjs` demonstrates how raw CSV datasets were transformed into the operational JSON structure. |
| **Product Design** | Custom CSS design system tailored for an "Executive Briefing" aesthetic (soft shadows, consistent padding, high signal-to-noise ratio). |

---

## Engineering Decisions

* **Rule-based Logic vs. ML:** For a prototype, deterministic rule-based algorithms (like sorting by highest deficit and checking for duplicates) provide immediate, verifiable value. Implementing a fake ML model would be unreliable and difficult to debug during an interview.
* **Client-Side State:** Redux or Context API was deemed overkill. A centralized `appState` object passed down via props enforces strict unidirectional data flow, making the prototype exceptionally easy to reason about.
* **Workflow Engine:** The pipeline was designed with explicit states (`draft`, `needs_revision`, `approved`, `running`, `completed`, `rejected`) rather than a simple boolean toggle. This mimics enterprise ERP systems and allows for accurate budget locking and refunding.

---

## Future Roadmap

* **Authentication & Role-Based Access:** Allowing Block Education Officers and Principals to log in and update intervention statuses directly.
* **Real-time Database:** Migrating the static JSON dataset to a PostgreSQL database via a lightweight backend (e.g., Node/Express).
* **Live Monthly Assessments:** Integrating dynamic monthly test scores to adjust intervention trajectories in real-time, rather than waiting for annual ASER reports.
* **Predictive Risk Modeling:** Deploying a true ML model to flag schools that are at high risk of dropping below baseline *before* the annual assessment.

---

## Known Limitations

* **Static Dataset:** The application runs entirely on a static JSON file. Refreshing the browser will reset the pipeline state.
* **Client-Side Persistence:** There is no `localStorage` implementation in this version.
* **No Authentication:** The app currently assumes the user is the DEO with global permissions.
* **Mocked Text:** Some qualitative fields (like Principal Notes) use static strings for demonstration purposes.

---

## Conclusion

The District Learning Command Center demonstrates that effective Product Engineering is not about just rendering charts on a dashboard. It is about understanding the user's workflow, identifying the exact moment of friction (analysis paralysis and disconnected implementation), and building a closed-loop system that actively drives decision-making, accountability, and measurable impact.
