# BriefReady

BriefReady is a responsive, role-based project briefing workspace built with React, TypeScript, and Vite.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; run the code linter with `npm run lint`.

## Demo flows

- Choose Client, Freelancer, or Admin on the registration screen.
- Client and freelancer profiles, briefs, projects, messages, preferences, and portfolio copy persist in browser local storage.
- Submit an idea to create an editable project brief; edit its fields and resolve missing items to recalculate completeness.
- Freelancer roadmap stages share progress with the client timeline. Stage files are represented by local file names.
- Admin's protected demo address is `admin@briefready.local`.
- Use the right rail for theme, profile, portfolio, client requests, and project submission.

The initial project and conversations are sample workspace data, not live customer data.

## Production work still required

This repository currently contains a frontend demo, not a production service. Authentication is local and is not secure; there is no API, database, email verification, authorization boundary, real-time service, or cloud file storage. Idea analysis uses a small deterministic local heuristic rather than an LLM. Admin metrics and verification applicants are illustrative. Before deployment, connect these flows to a secured backend, persistent database, verified authentication, file storage, notifications, and real application data. Never use the local demo credentials for a real account.
