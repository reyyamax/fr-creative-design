import { createClient } from "@supabase/supabase-js";

// Public shop client — the anon key is safe in the browser because Row Level
// Security (RLS) decides what anyone can read/write.
// Set these in Vercel (Settings -> Environment Variables, then REDEPLOY)
// and locally in .env.local:
//   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
//   VITE_SUPABASE_ANON_KEY=your-anon-public-key
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.warn(
    "Supabase env vars missing — set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY",
  );
}

export const supabase = createClient(
  url || "https://placeholder.supabase.co",
  anonKey || "placeholder-anon-key",
);
