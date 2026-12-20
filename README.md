# MattStrat — AI Strategy Agent & Visual Canvas PWA

An installable, offline-capable Progressive Web App combining an infinite visual strategy canvas (`@xyflow/react`) with a contextual, opinionated senior brand and digital strategy copilot.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Optional: Enable Live Gemini AI

MattStrat works immediately out of the box using its built-in **Local Strategist** analyser (offline, zero key required). To connect live Gemini API responses with structured canvas mutations, either:

1. Open **Settings** (gear icon in the top bar) and paste your Gemini API key (stored locally in IndexedDB), **or**
2. Create a `.env` file in the project root:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

You can also point the app to a custom serverless proxy endpoint inside **Settings** if deploying publicly.

## Production Build & PWA Install

```bash
npm run build
npm run preview
```

Once served over `https://` or `http://localhost`:
- **macOS (Chrome / Safari)**: Click **Install MattStrat** in the address bar or **File → Add to Dock…**
- **iOS (Safari)**: Tap **Share → Add to Home Screen**

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `N` | New Thought Card |
| `⌘ / Ctrl + K` | Command palette & quick AI prompt |
| `Shift + 1` | Fit canvas view |
| `G` | Toggle snap-to-grid |
| `Backspace` / `Delete` | Delete selected nodes or links |
| `⌘ / Ctrl + Z` / `Shift + Z` | Undo / Redo |
| `⌘ / Ctrl + D` | Duplicate selected card(s) |
