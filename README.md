# MailMind AI — Next.js Gmail Workspace (Demo)

This repository contains a demo Next.js application showcasing an AI-powered Gmail workspace called MailMind AI. The app demonstrates an App Router layout, client-side UI components, Google OAuth integration, and an example dashboard with triage and analytics mockups.

## Summary

- Purpose: Prototype an AI-first Gmail workspace that triages, summarizes, and helps manage email at scale.
- Core features seen in the UI: AI Smart Triage, Sender Management (unsubscribe/block), Deep Analytics, Smart Inbox preview, and Google OAuth-based connection to Gmail.
- Intended use: portfolio/resume demo, quick prototyping of Gmail integrations, or as a starter template for a mailbox product.

## Tech Stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- lucide-react (icons)

Dependencies are listed in `package.json`.

## Project Structure (key files)

- `src/app/page.tsx` — Public homepage and marketing UI (hero, features, pricing, mock dashboard preview).
- `src/app/layout.tsx` — Global layout and styles for the app.
- `src/app/api/auth/google/route.ts` — Server route that redirects to Google's OAuth2 consent endpoint (example helper).
- `src/app/dashboard/` — Dashboard routes and components (mock data, inbox interactions, AI assistant UI).
- `public/` — Static assets.
- `next.config.ts` — Next.js configuration (minimal placeholder in repo).
- `package.json` — Scripts and dependencies.

## Environment variables

The app expects (optional) environment variables for Google OAuth and app URLs. Create a `.env.local` in the project root with values like:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: used in client-side sign-in flows.
- `NEXT_PUBLIC_APP_URL`: used to build redirect URIs; defaults to `http://localhost:3000` if not set.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Run the dev server:

```bash
npm run dev
```

3. Open http://localhost:3000 in your browser.

Notes:
- The home page includes client-side Google sign-in flows that require `NEXT_PUBLIC_GOOGLE_CLIENT_ID` to be set for a full experience.
- If you don't provide Google credentials, the UI still functions as a static demo/mock.

## Available scripts (from `package.json`)

- `npm run dev` — Start Next.js dev server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

## Routes and behavior

- `/` — Marketing/home page with hero, features, and preview mockup (`src/app/page.tsx`).
- `/api/auth/google` — Redirects to Google OAuth2 consent (see `src/app/api/auth/google/route.ts`).
- `/dashboard` — Protected-style dashboard pages that read tokens from localStorage for demo purposes (`src/app/dashboard`).

Authentication notes:
- The app demo uses Google Identity Services to request an `openid profile email` token client-side and stores a profile token in `localStorage` under `gmail_access_token` and `mailmind_user_email` for demo flows. The server-side route at `/api/auth/google` builds a redirect URL for an alternate OAuth flow.

## How to add your resume

- To include a resume in the repo, add either `resume.md` (Markdown) or `resume.pdf` (binary) to the project root. Then link to it from this README or a page in `src/app`.

Example link (Markdown):

```markdown
[My Resume](./resume.pdf)
```

## Deploying

- Vercel is recommended for Next.js apps. Connect the repo to Vercel and set the same environment variables in the Vercel dashboard.

## Contributing

- This project is a demo template. Feel free to open issues or make PRs if you want to extend it.

## License

- This repository contains demo assets. Add a license file if you plan to share publicly.

---

If you'd like, I can now:

- Add a `resume.md` with your content and link it from this README.
- Recreate a short `resume.pdf` if you provide the PDF.
- Commit these changes for you (if you'd like a git commit message).

Tell me which option you prefer and provide the resume content or file if you want it added.
