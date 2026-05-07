"use client";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseBrowserClient =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          // Force implicit flow so OAuth tokens arrive as #access_token= in the
          // hash, which the checkout simulator already parses. PKCE (the v2
          // default) sends ?code= instead, which the simulator does not handle.
          flowType: "implicit",
        },
      })
    : null;
