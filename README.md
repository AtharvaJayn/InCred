# incred.co website

LinkedIn content management for Finance, Tech and Compliance (Incredible Corporate Communication).
React 19 + Vite 8, static site, hash-based pages (`#home`, `#case-study`, `#audit`, `#about`, `#180-days`).

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Deploy on Vercel

Framework preset **Vite**, build command `npm run build`, output directory `dist` (already set in `vercel.json`).
No environment variables are needed.

## Settings you may change (`src/config.js`, `src/lib/links.js`)

| Setting | What it is |
|---|---|
| `SHEET_ENDPOINT` | Google Apps Script web app the audit form sends to (script in `google-sheet/apps-script.gs`) |
| `GA_MEASUREMENT_ID` | Google Analytics 4 ID (`G-…`). Empty = no analytics. Sends only from incred.co |
| `BOOKING_URL` | Calendly link used by every "Book a discovery call" button |
