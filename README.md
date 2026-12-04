# Anna's Dog Grooming on AWS Amplify Gen 3

A Next.js app on AWS Amplify Gen 3 for the Anna's Dog Grooming webinar demo. It uses Amplify's built-in auth (email and password, Better Auth under the hood) and a Postgres `appointments` table protected by row-level security.

## Run locally

Needs AWS CLI v2 (`aws amplifygen3`), Docker and Node 22+.

```bash
npm install
aws amplifygen3 local run
```

This starts the local backend (auth, Postgres, data API) in Docker, applies `migrations/`, and runs `next dev` on http://localhost:3000 with `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` set. Sign-up emails are caught by Mailpit at http://localhost:8025.

## Build

`next build` prerenders the page, so it needs `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` in the environment (`next.config.ts` exposes them to the browser as `NEXT_PUBLIC_*`).

## Deploy

```bash
aws amplifygen3 deploy --env production
```

## Layout

- `amplify.jsonc`: app name, build settings and `backend.auth` (email/password sign-in, trusted origins).
- `migrations/`: SQL migrations; `appointments` rows are readable and deletable only by the user who booked them (`auth.uid()`).
- `lib/backend.ts`: the `@aws-amplifygen3/backend-client-js` client.
- `app/grooming-app.tsx`: sign-in/sign-up and booking UI.
