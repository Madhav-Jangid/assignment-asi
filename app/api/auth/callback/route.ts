import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = searchParams.get('next') ?? '/checkout';
  const oauthError = searchParams.get('error');

  // OAuth provider returned an error (e.g. user denied consent).
  if (oauthError) {
    const desc = searchParams.get('error_description') ?? oauthError;
    console.error('[auth/callback] OAuth error:', desc);
    return NextResponse.redirect(
      `${origin}/checkout?auth_error=${encodeURIComponent(desc)}`,
    );
  }

  // The app uses implicit flow (flowType: 'implicit' in supabase-browser.ts),
  // so OAuth tokens arrive as a hash fragment (#access_token=…) directly at the
  // redirectTo URL — this server route is never called for normal sign-in.
  //
  // This route exists only for Supabase email-based flows (magic links, email
  // confirmation) that still issue a ?code= param.  Forward the code to the
  // client page so the browser Supabase client can exchange it — the server
  // client must NOT consume it because it lacks the PKCE code_verifier stored
  // in the browser's sessionStorage.
  const code = searchParams.get('code');
  const dest = new URL(`${origin}${next}`);
  if (code) dest.searchParams.set('code', code);

  return NextResponse.redirect(dest.toString());
}
