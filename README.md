## Gym Progress

Track your gym days on a calendar and log weight/reps per exercise.

### Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma + PostgreSQL

### Local setup

1. Create a Postgres database (e.g. a free [Neon](https://neon.tech) or [Vercel Postgres](https://vercel.com/storage/postgres) project).
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL` (and `DATABASE_URL_UNPOOLED` if your provider gives a separate direct connection string).
3. Install dependencies and push the schema:

   ```bash
   npm install
   npx prisma db push
   npm run dev
   ```

4. Open http://localhost:3000.

### Deploying to Vercel

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Add a Postgres database via Vercel's Storage tab (or connect an external one like Neon) — this sets `DATABASE_URL` / `DATABASE_URL_UNPOOLED` automatically.
4. Add a build step to run `prisma generate` (Vercel does this automatically when `@prisma/client` is a dependency) and run `npx prisma db push` once against the production database to create the tables.
5. Deploy.

### Data model

- `WorkoutLog` — one row per day you went to the gym (powers the calendar view).
- `Exercise` — a named exercise (e.g. "Bench Press").
- `ExerciseEntry` — a logged set: weight, reps, sets, date, for a given exercise.
