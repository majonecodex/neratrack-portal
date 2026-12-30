# NeraTrack Portal

Client delivery portal built with Angular (standalone components), TypeScript, SCSS, client-side routing, and a REST API backed by `json-server`.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the mock API (`json-server` on `http://localhost:3000`):
   ```bash
   npm run api
   ```
3. In a second terminal, start the Angular dev server:
   ```bash
   npm start
   ```
4. Open `http://localhost:4200`.

> The dashboard loads projects from `http://localhost:3000/projects`, so `npm run api` must be running.

## Scripts

- `npm run api` — serve `db.json` with json-server on port 3000
- `npm start` — start the Angular dev server
- `npm run build` — production build
- `npm test` — run unit tests with Vitest
