import { createClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client.
 * Uses SUPABASE_SECRET_KEY for privileged read access to the database.
 * MUST ONLY be imported in Server Components, Route Handlers, or Server Actions.
 */
export function createServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecret) {
    throw new Error(
      "Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY"
    );
  }

  return createClient(supabaseUrl, supabaseSecret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
