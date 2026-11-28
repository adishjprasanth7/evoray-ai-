# Evoray AI (游玩计划AI)

**Evoray AI** is an AI-powered, budget-aware travel planning **Anna AI OS App** (`schema: 4`, `static-spa`), designed primarily for Simplified Chinese (`zh-CN`) users with an instant English (`en`) language toggle.

## Features

- **Discover & Quick Start**: Hero launcher, 8 popular Chinese destinations (成都、上海、北京、杭州、重庆、西安、广州、云南), travel inspiration cards, and recent trips.
- **AI Trip Generator**: Validates destination, dates (up to 21 days), travelers, RMB budget (total or per-person), 10 travel styles, pace, transport, accommodation, and optional weather notes.
- **Structured Day-by-Day Itinerary**: Generates geographically sensible morning/afternoon/evening plans, attractions, food recommendations, transport, approximate duration, practical tips, and rainy-day/low-energy alternatives—with inline editing.
- **Budget Breakdown & Warnings**: Splits estimated RMB costs across transportation, accommodation, food, attractions, shopping, and other expenses, with per-person estimates, remaining balance, and over-budget alerts. *(All prices are AI estimates, not verified live prices.)*
- **AI Trip Chat**: Natural-language itinerary edits (e.g. making Day 2 cheaper, adding food experiences, adjusting pace) while preserving unmodified days.
- **Smart Packing List**: Generated from destination climate traits, trip duration, travel styles, and user-provided weather notes, with interactive check-off and custom items.
- **Saved Trips & Sharing**: Save, rename, open, edit, and delete trips via Anna Persistent Storage (`anna.storage.*`), plus copy-to-clipboard summaries and Anna public share links (`anna.share.publish`).

## Anna AI OS Integration

- **Manifest**: [`manifest.json`](manifest.json) (`schema: 4`, `form_factors: ["desktop", "mobile"]`, `ui.host_api.share: true`)
- **Listing**: [`app.json`](app.json) (`slug: "evoray-ai"`)
- **Host APIs used**: `anna.llm.complete`, `anna.storage.get/set/delete`, `anna.files.upload_init/upload_finalize`, `anna.share.publish`, `anna.window.set_title`
- **Honest Offline/Preview Behavior**: When `anna.llm.complete` is unavailable (e.g. standalone preview or `anna-app dev` without `--llm`), the app clearly displays a status banner and never substitutes fake AI output.

## Project Structure

```
evora/
├── app.json                 # Anna App Store listing metadata
├── manifest.json            # Anna App schema-4 manifest
├── package.json             # Scripts & @anna-ai/cli + vitest devDeps
├── bundle/
│   ├── index.html           # Mobile-first SPA entry
│   ├── styles.css           # Editorial light UI + safe-area mobile layout
│   ├── app.js               # Main UI controller
│   ├── anna-bridge.js       # Anna App SDK & Host API wrapper
│   ├── trip-logic.js        # Validation, prompts, budget, packing & share logic
│   ├── destinations.js      # 8 curated Chinese destinations + inline SVG art
│   ├── i18n.js              # Simplified Chinese (zh-CN) & English (en)
│   └── assets/icon.svg      # App icon
└── tests/
    └── tripcraft.spec.js    # Vitest + @anna-ai/cli/test (mountBundle) suite
```

## Local Development & Testing

```powershell
# Install dependencies
npm install

# Validate Anna manifest & strict Host API usage
npm run validate

# Run unit & Anna mountBundle integration tests
npm test

# Run local Anna App harness (requires `uv` installed)
npm run dev

# Run with live Anna LLM & APS storage (requires PAT configured)
npx anna-app dev --llm --storage aps
```

## Publishing to Anna App Store

1. Verify locally with `npm run validate`, `npm test`, and `npx anna-app dev --llm --storage aps`.
2. Prepare a 256×256 logo and screenshots in the Anna Developer Console (or via `anna-app` CLI).
3. Push listing metadata (`app.json`), create version `1.0.0` with `manifest.json`, and upload `bundle/`.
4. Submit for review (`anna-app apps submit-review`) and publish (`anna-app apps release 1.0.0`) once approved.
