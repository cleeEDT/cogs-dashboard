# Everyday Technologies · COGS Reduction Dashboard

A single-page dashboard for tracking the leadership team's COGS reduction action items. Used in the weekly update meeting to review status, log progress, and keep accountability visible.

Currently includes the **4 initiatives owned by Amy Prenger and Cody Lee**. Placeholder slots are reserved for Joe Clemons and Steve Stepler — drop their action items in when ready.

---

## How saving works (read this first)

The dashboard uses **shared cloud storage** via Netlify Blobs. Every change you make is:

1. **Saved instantly to your browser** (so the UI is snappy)
2. **Synced to a shared server** about half a second later (so everyone sees it)

The team server is the source of truth. When Amy logs the May Net Material value on her laptop, you'll see it on yours within 30 seconds (or immediately if you switch back to the dashboard tab).

A **status pill** in the top-right shows the sync state:

| Status | Meaning |
| --- | --- |
| `SAVING…` (amber, pulsing) | Pushing your change to the server |
| `SYNCED` (green) | Your local state matches the server |
| `OFFLINE` (red) | Can't reach the server — your edits are saved locally and will sync when the connection is restored |

**Concurrency note:** Last-write-wins. If two people edit the same initiative within a few seconds of each other, whichever save lands at the server second will overwrite. With four people updating their own initiatives once a week, this is essentially never going to happen — but it's worth knowing.

---

## What's in the bundle

```
cogs-dashboard/
├── index.html                    # the dashboard (single file, includes embedded logo)
├── logo.png                      # full logo (used by social previews)
├── logo-hex.png                  # hex mark (backup; logo is also embedded in index.html)
├── netlify.toml                  # Netlify configuration (publish dir + functions)
├── package.json                  # declares @netlify/blobs dependency
└── netlify/
    └── functions/
        ├── state-get.mjs         # GET /api/state-get → returns saved JSON
        └── state-set.mjs         # POST /api/state-set → writes JSON to Blobs
```

---

## Deploy to Netlify

### Option A — Drag & drop (works, but limited)

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag the `cogs-dashboard` folder onto the page
3. Wait for the upload to finish

**However:** drag-and-drop deploys do not run `npm install`, so the `@netlify/blobs` package will not be available and the sync functions will fail. The dashboard will still work — it'll just show OFFLINE forever and your data won't be shared. Use Option B for shared sync.

### Option B — Git deploy (recommended)

1. Push this folder to a Git repo (GitHub, GitLab, or Bitbucket)
2. In Netlify: **Add new site → Import an existing project → Pick your repo**
3. **Build settings:**
   - Build command: `npm install`
   - Publish directory: `.` (just a dot)
   - Functions directory: `netlify/functions` (auto-detected from `netlify.toml`)
4. Click **Deploy**

Netlify will install the npm dependencies and wire up the functions. Every push to your repo automatically redeploys.

### Option C — Netlify CLI (fastest if you already use it)

```bash
cd cogs-dashboard
npm install
netlify deploy --prod
```

### Verify the backend after deploy

1. Open `https://<your-site>.netlify.app/`
2. Open browser DevTools → Network tab
3. Refresh the page — you should see a `state-get` request returning 200 (with `{state: null}` the first time)
4. Make a change in the dashboard — you should see a `state-set` request go out with status 200
5. The sync pill in the top right should turn green and say **SYNCED**

If the sync pill stays red **OFFLINE**, check the **Functions** tab in your Netlify site dashboard for error logs.

---

## Using the dashboard in your weekly meeting

### The flow
1. Open the dashboard URL in the meeting (anyone on the team — same URL works for everyone)
2. Each owner walks through their initiative card(s)
3. Click **+ Add Update** to log this week's progress, blockers, and next steps
4. For checkpoint updates (Day 30, 60, 90), select the checkpoint and enter the current metric
5. Set the status pill (On Track / At Risk / Off Track / Complete)
6. Check off completed Key Actions

### Month-end KPIs (Amy)
At each month close, click any `+ LOG` row in the top KPI strip to enter the latest values for Contribution Margin, Net Material Cost, and Subcontract Cost. The dashboard automatically:
- Updates the headline value to show the most recent month
- Shows a delta (▲/▼) vs the April baseline
- Color-codes the month bar green or red based on whether you're moving in the right direction

### Backups (just in case)
The dashboard still has **Export / Import** buttons in the top right. These let you download the entire state as a JSON file — useful if you want a snapshot before making major changes, or as a periodic backup. Netlify Blobs is durable storage, but having a JSON export in OneDrive once a quarter is cheap insurance.

---

## Adding new initiatives (Joe and Steve)

When Joe and Steve send their action items, you have two options:

**Option 1 — Ask Claude to add them.** Share their slides or notes.

**Option 2 — Edit it yourself.** Open `index.html` and find the `DEFAULT_INITIATIVES` array. Each initiative is an object with these fields:

```js
{
  id: 'init-05',
  number: '05',
  owner: 'Joe',
  ownerFull: 'Joe Clemons',
  ownerRole: 'President',
  title: 'INITIATIVE TITLE',
  subtitle: 'Subtitle goes here',
  metric: 'How you will measure it',
  baselineLabel: '5.0%',
  baselineValue: 5.0,
  goalLabel: '< 3.0%',
  goalValue: 3.0,
  metricUnit: '%',
  direction: 'down',
  status: 'not-started',
  startDate: null,
  checkpoints: { '30': null, '60': null, '90': null },
  actions: [
    { text: 'First action item', done: false },
    { text: 'Second action item', done: false }
  ],
  updates: []
}
```

**Important:** When you redeploy with new initiatives, the existing saved state in Netlify Blobs still wins — new initiatives won't show up until you either click **Reset** in the UI or manually merge them into the saved state. Easiest path: ask Claude to merge them in.

---

## How the checkpoint timeline works

Each initiative shows 4 points: **Day 0 (baseline)** → **Day 30** → **Day 60** → **Day 90 (goal)**.

- **Day 0** is fixed at the baseline value from the original P&L analysis
- **Day 30/60/90** start empty. First checkpoint update sets the "start date" and computes the expected dates for the other two
- Click any checkpoint dot, or click **+ Add Update**, to log a value
- When Day 90's logged value beats the target, its dot turns **green**

---

## Architecture notes

- **Frontend:** Single HTML file. All state lives in `state.initiatives` and `state.kpis`. Render is a single pass — re-renders the whole DOM on every change. Fine at this scale.
- **Sync:** Optimistic local writes + debounced server POST. Background polling every 30 seconds, plus an immediate fetch when the tab becomes visible.
- **Storage:** Netlify Blobs, single key `state` in store `cogs-dashboard`. Whole state is stored as one JSON document. Acceptable since the document is small (< 50KB even with several months of weekly updates).
- **Auth:** None. URL is the gate. If you ever need real auth, the next step would be Netlify Identity (free for up to 1000 active users).
