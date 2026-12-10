# NestCircle — AI-Powered Flatmate Matching + Property Discovery

**Tagline:** *Find Your People. Find Your Place. Live with Trust.*

NestCircle is a full-stack modular monolith built with **Next.js (App Router)**, **TypeScript (strict mode)**, **Tailwind CSS**, **Supabase (PostgreSQL + Auth + Storage + RLS)**, and **Google Gemini (`@google/genai`)**.

---

## Core Features

1. **Hinglish / Hindi / English AI Onboarding (`/ai-assistant`)**:
   - Server-side Gemini structured JSON extraction (`src/modules/ai/preference-extractor.ts`) validated with Zod.
   - Browser Web Speech API voice input with text fallback.
   - Editable extracted preferences before saving.
2. **Three Independent Matching & Recommendation Engines**:
   - `FlatmateMatchingService`: Hard-constraint filtering + weighted lifestyle scoring.
   - `PropertyMatchingService`: Separate rental & sale ranking with monthly cost breakdowns.
   - `CombinedRecommendationService`: Connects **Person A + Person B + Property X**, computing proportional rent shares and combined budget fit.
3. **Property Marketplace & Owner Portal (`/properties`, `/owner`)**:
   - Rental & sale listings, search, filters, pagination, favourites, and owner/broker CRUD with ownership checks.
4. **Trust, Verification & AI Clash Report (`/trust`, `/clash-report`)**:
   - Clearly labeled simulated verification badges, safety tips, reporting, blocking, monthly check-ins, and AI Clash Reports with editable house rules.
5. **Connections & Messaging (`/messages`)**:
   - Connection requests (accept/reject) and participant-scoped conversations.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and add your Supabase & Gemini keys (or leave empty to run in **explicit Demo Mode**):
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Database Setup

1. Run the SQL migrations in order inside your Supabase SQL Editor (or via Supabase CLI):
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
2. Seed the demo dataset:
   - `supabase/seed.sql`

---

## Verification Commands

- TypeScript check: `npm run typecheck`
- ESLint: `npm run lint`
- Unit & authorization tests: `npm test`
- Production build: `npm run build`

---

## Deployment (Vercel + Supabase)

1. Push the repository to GitHub.
2. Import into Vercel and add environment variables from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL=gemini-2.5-flash`
3. Deploy.
