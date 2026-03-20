# Lexicon Vault

Your personal vocabulary knowledge base. Cross-device, real-time synced, built for readers.

## Stack
- **Next.js 14** — frontend framework
- **Supabase** — Postgres database + REST API (free tier)
- **Vercel** — deployment (free tier)

---

## Deploy in 10 minutes

### Step 1 — Set up Supabase (free)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project**, name it `lexicon-vault`, pick a region close to you
3. Once created, go to **SQL Editor** → **New query**
4. Paste the entire contents of `supabase-schema.sql` and click **Run**
5. Go to **Settings** → **API** and copy:
   - `Project URL` → this is your `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → this is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Step 2 — Deploy to Vercel (free)

**Option A: via GitHub (recommended)**
1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com), sign in, click **Add New Project**
3. Import your GitHub repo
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key

   No other keys needed — word lookup uses the free Dictionary API (no account required).
5. Click **Deploy** — done in ~2 minutes

**Option B: via Vercel CLI**
```bash
npm i -g vercel
cd lexicon
vercel
# follow prompts, then add env vars via vercel.com dashboard
```

### Step 3 — Use it everywhere
Open your Vercel URL on Mac, iPhone, Windows — it's the same database, instantly synced.

**Tip:** on iPhone, open in Safari → Share → **Add to Home Screen** to get an app icon.

---

## Local development

```bash
# 1. Install dependencies
npm install

# 2. Create .env.local
cp .env.local.example .env.local
# Fill in your Supabase URL and anon key

# 3. Run
npm run dev
# Open http://localhost:3000
```

---

## Features

- **Context-first capture** — every word stores the sentence you found it in + the source
- **"Spotted again" tracker** — tap when you encounter a word in the wild; watch the dots fill up
- **Domain tags** — tag words as `literary`, `legal`, `scientific`, `archaic`… filter by vibe
- **Your own sentence** — optional field; the most powerful memorization technique
- **3 sort modes** — recent, alphabetical, or most-spotted
- **Full-text search** — search across words, definitions, and sources

---

## Adding auth later (optional)

If you want proper login (so only you can access your vault), Supabase has built-in Auth. In `supabase-schema.sql`, uncomment the RLS lines and add a policy like:

```sql
create policy "Users can only access their own words"
  on words for all
  using (auth.uid() = user_id);
```

Then add a `user_id uuid references auth.users` column and integrate Supabase Auth in the app. For a personal single-user vault on a private URL, the current setup (no auth, anon access) is fine.
