## Supabase setup (login + saved location)

1. Create a free project at [supabase.com](https://supabase.com)
2. In the SQL editor, run the contents of `supabase_schema.sql`
3. In Project Settings → API, copy the URL and anon key
4. Add them as environment variables in Render:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Redeploy

Users can then sign in with a magic link, save a location, and turn notifications on. The background checker for new races can be added next.