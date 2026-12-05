# Wellnest — Personal Health Manager

A course-project web app for setting small health goals and tracking exercise, sleep, and water habits.

## Current build

- Custom React and TypeScript interface (no Bolt-generated frontend)
- Public landing page, sign-in/sign-up screens, dashboard, daily log, goals, progress, and settings
- Supabase Auth and per-user Postgres data when project environment values are configured
- Row Level Security migration in `supabase/migrations/`
- Voice capture creates a reviewable draft in supported browsers
- Demo mode uses sample data and local insight text; it does **not** call OpenAI or store personal entries
- Watch integration is intentionally outside this first web build; a Health Connect companion app would be a separate Android project

## Run locally

1. Install Node.js LTS.
2. Run `npm install` and `npm run dev`.
3. Copy `.env.example` to `.env.local` and add the Supabase project URL and publishable key after the Supabase project is ready.
4. Apply the SQL migration in `supabase/migrations/` to the new Supabase project.

Without Supabase configuration, the landing page and read-only demo remain available. Sign-up and personal-data screens explain that account storage must be configured; the app does not pretend local browser storage is private account storage.

## Privacy and secrets

- Never commit `.env.local` or service/secret keys.
- The browser uses only the Supabase publishable key. RLS policies restrict each row to `auth.uid()`.
- Demo insights are sample/local copy. No OpenAI key or API billing is needed for this build.
- Do not use real medical records for the course demonstration.
