# React + Vite
0# Companies Directory

A React + Vite frontend that displays sample company data with search, filters, sort, and pagination. Uses Tailwind CSS for styling.

Quick setup (recommended)

1. Open a `cmd.exe` terminal in the project folder and install dependencies:

```cmd
cd /d "C:\Users\bojja\OneDrive\Desktop\company\companies-directory"
npm install
```

2. Start the mock API (json-server) from the project root:

```cmd
npm run mock
```

This serves `db.json` at `http://localhost:4000/companies`.

3. Start the dev server:

```cmd
npm run dev
```

Open the URL shown by Vite (for example, `http://localhost:5177`). The app is configured to use `http://localhost:4000` by default (or you can set a different base URL using a Vite env var `VITE_API_BASE`).

Notes

- Tailwind is configured (`tailwind.config.cjs`, `postcss.config.cjs`) and `src/index.css` includes `@tailwind` directives.
- The app component `src/CompaniesDirectory.tsx` will attempt to fetch from the API endpoint defined by `VITE_API_BASE` (if set) or `http://localhost:4000` by default. If the API request fails the component falls back to embedded mock data so the UI still works.

Change API base via `.env` (optional)

Create a `.env` file in the project root and add:

```
VITE_API_BASE=http://localhost:4000
```

Advanced

- To point the app at a real backend instead of the mock, run your backend and set `VITE_API_BASE` accordingly.
- Consider removing the embedded fallback in `src/CompaniesDirectory.tsx` if you want the UI to require the real API.

If you want, I can:
- Remove the legacy `src/companyAs.tsx` to avoid confusion.
- Add an npm script to run json-server + vite concurrently.
- Polish the UI further (badges, avatars, responsive tweaks).

I have already removed `src/companyAs.tsx` and added a combined script `npm run dev:all` that runs both the mock API and the Vite dev server. After installing dependencies, run:

```cmd
npm run dev:all
```

This will start the mock API on port 4000 and Vite simultaneously.
