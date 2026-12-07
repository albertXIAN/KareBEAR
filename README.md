# KareBEAR Netlify app

The React web app and its server-side Netlify Functions live on `codex/netlify-app`. This branch includes the December 4 web updates: feelings check-ins, the parent logbook, transcript privacy controls, the pastel design, and Netlify deployment support.

The native SwiftUI project lives separately on `codex/ios-app`. Each branch builds independently. Make platform changes on the matching branch; merging one platform branch into the other would restore the combined project.

## Run locally

Use Node.js 22 and npm, matching the Netlify build configuration. If you use nvm, run `nvm use` first.

```sh
npm ci
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`. The Express development server serves both the React app and `/api/*` endpoints.

Care step extraction uses the built-in parser by default. To enable Gemini, set both `USE_GEMINI=true` and a real `GEMINI_API_KEY` in `.env` locally or in Netlify's environment variables. Keep the key server-side.

## Check the project

```sh
npm test
npm run lint
npm run build
```

`npm run preview` previews the built static frontend; use the development server or Netlify to exercise the API endpoints.

## Deploy to Netlify

Connect this repository to a Netlify site and select **`codex/netlify-app` as the production branch**. Use the repository root as the base directory. The checked-in `netlify.toml` configures:

- Build command: `npm run build`.
- Publish directory: `dist`.
- Functions directory: `netlify/functions`.
- Node.js version: `22`.

The functions expose `GET /api/health` and `POST /api/extract-steps`. Gemini remains off unless explicitly enabled in the site's environment variables.

Creating this branch does not change an existing Netlify site's production branch or deploy a site.

## Project layout

- `src/`: React UI, state, and care logic.
- `public/`: web images and bundled fonts.
- `server/`: care extraction shared by the development server and Netlify Functions.
- `server.ts`: local Express server.
- `netlify/functions/`: production API endpoints.

## Work on both projects

Use a separate Git worktree for each platform to open both projects at once. Find the local checkout directories with:

```sh
git worktree list
```

Open the directory listed for the branch you want to work on. Git keeps each worktree on its own branch; commits and history are shared by the repository.

The original `main` and `feature/mood-log-and-privacy` history is retained. The Netlify branch starts from the web updates at `bfd7251`; the iOS branch starts from `main` at `921cce2`.
