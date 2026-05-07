"use client";

import { LogIn, LogOut, RefreshCw, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { clearLocalCart, readLocalCart, subscribeLocalCart, type LocalCartItem } from "@/lib/local-cart";
import { supabaseBrowserClient } from "@/lib/supabase-browser";

type ServerCartRow = {
  id: string;
  quantity: number;
  itemname: string;
  category: string;
  image: string;
};

const AUTH_SESSION_KEY = "asi.auth.session";
const AUTH_CALLBACK_KEY = "asi.auth.callback";

type StoredAuthSession = {
  email: string | null;
  token: string | null;
  expiresAt: number | null;
  updatedAt: number;
};

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function readStoredSession(): StoredAuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAuthSession;
  } catch {
    return null;
  }
}

function writeStoredSession(session: StoredAuthSession) {
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export function CheckoutSimulator() {
  const [email, setEmail] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [localItems, setLocalItems] = useState<LocalCartItem[]>([]);
  const [serverItems, setServerItems] = useState<ServerCartRow[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    async function boot() {
      const local = readLocalCart();
      setLocalItems(local);

      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const hashAccessToken = hashParams.get("access_token");
      const hashRefreshToken = hashParams.get("refresh_token");
      const hashExpiresAt = hashParams.get("expires_at");

      if (hashAccessToken) {
        const payload = decodeJwtPayload(hashAccessToken);
        const parsedEmail =
          payload && typeof payload.email === "string" ? payload.email : null;
        const parsedExpiresAt = hashExpiresAt ? Number(hashExpiresAt) : null;

        writeStoredSession({
          email: parsedEmail,
          token: hashAccessToken,
          expiresAt: Number.isFinite(parsedExpiresAt) ? parsedExpiresAt : null,
          updatedAt: Date.now(),
        });

        localStorage.setItem(
          AUTH_CALLBACK_KEY,
          JSON.stringify({
            access_token: hashAccessToken,
            refresh_token: hashRefreshToken,
            expires_at: parsedExpiresAt,
            email: parsedEmail,
            receivedAt: Date.now(),
          }),
        );

        setEmail(parsedEmail);
        setToken(hashAccessToken);
        setStatus("Signed in with Google. Session saved locally.");

        // Clean OAuth fragment from URL after we persist tokens.
        window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
      }

      const cached = readStoredSession();
      if (!hashAccessToken && cached) {
        setEmail(cached.email);
        setToken(cached.token);
      }

      if (!supabaseBrowserClient) return;

      if (hashAccessToken && hashRefreshToken) {
        const { error: sessionError } = await supabaseBrowserClient.auth.setSession({
          access_token: hashAccessToken,
          refresh_token: hashRefreshToken,
        });
        if (sessionError) {
          // setSession failed (bad API key, network error, clock skew).
          // The email/token were already set from the hash above — keep them.
          // Do NOT call setEmail(null) here.
          setStatus(`Signed in with Google. (Session sync failed: ${sessionError.message})`);
        }
      }

      const { data } = await supabaseBrowserClient.auth.getSession();
      const current = data.session;
      if (current?.access_token) {
        const resolvedEmail = current.user.email ?? null;
        const expiresAt = current.expires_at ?? null;
        setEmail(resolvedEmail);
        setToken(current.access_token);
        writeStoredSession({
          email: resolvedEmail,
          token: current.access_token,
          expiresAt,
          updatedAt: Date.now(),
        });
      }

      const {
        data: { subscription },
      } = supabaseBrowserClient.auth.onAuthStateChange((event, session) => {
        if (session) {
          // Valid session — update state unconditionally.
          const nextEmail = session.user.email ?? null;
          const nextToken = session.access_token ?? null;
          setEmail(nextEmail);
          setToken(nextToken);
          writeStoredSession({
            email: nextEmail,
            token: nextToken,
            expiresAt: session.expires_at ?? null,
            updatedAt: Date.now(),
          });
        } else if (event === "SIGNED_OUT") {
          // Explicit sign-out only — clear state.
          setEmail(null);
          setToken(null);
          localStorage.removeItem(AUTH_SESSION_KEY);
        }
        // For other null-session events (failed token refresh, bad API key 401)
        // we intentionally do nothing so the locally-decoded state is preserved.
      });

      return subscription;
    }

    let authSubscription: { unsubscribe: () => void } | null = null;
    void boot().then((subscription) => {
      authSubscription = subscription ?? null;
    });

    const unsub = subscribeLocalCart(() => setLocalItems(readLocalCart()));
    return () => {
      unsub();
      authSubscription?.unsubscribe();
    };
  }, []);

  async function signIn() {
    if (!supabaseBrowserClient) return;
    await supabaseBrowserClient.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.href },
    });
  }

  async function signOut() {
    if (!supabaseBrowserClient) return;
    await supabaseBrowserClient.auth.signOut();
    localStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem(AUTH_CALLBACK_KEY);
    setEmail(null);
    setToken(null);
    setServerItems([]);
    setStatus("Signed out successfully.");
  }

  async function loadServerCart(accessToken: string) {
    const response = await fetch("/api/cart", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await response.json();
    setServerItems(data.items || []);
  }

  async function syncLocalCartToDb(accessToken: string) {
    const items = readLocalCart();
    if (!items.length) return;

    for (const item of items) {
      await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ slug: item.slug, quantity: item.quantity }),
      });
    }

    clearLocalCart();
    setLocalItems([]);
  }

  async function proceedToCheckout() {
    if (!email || !token) {
      setStatus("Please sign in to sync your cart and continue to checkout.");
      return;
    }

    setSyncing(true);
    setStatus("Syncing your cart…");

    await syncLocalCartToDb(token);
    await loadServerCart(token);

    setStatus("Cart synced. Checkout complete.");
    setSyncing(false);
  }

  const localUnits = useMemo(
    () => localItems.reduce((sum, item) => sum + item.quantity, 0),
    [localItems],
  );

  const persistedUnits = useMemo(
    () => serverItems.reduce((sum, item) => sum + item.quantity, 0),
    [serverItems],
  );

  const totalUnits = localUnits + persistedUnits;

  return (
    <div className="mt-8 space-y-4">

      {/* Auth bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-[#f5f5f7] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-black/10">
            <ShoppingBag size={15} className="text-[#1d1d1f]" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-[#1d1d1f]">
              {email ? email : "Guest session"}
            </p>
            <p className="text-[11px] text-[#6e6e73]">
              {email ? "Signed in — cart syncs to your account" : "Sign in to save and sync your cart"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!email ? (
            <button
              type="button"
              onClick={signIn}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#1d1d1f] px-4 text-sm font-medium text-white transition hover:bg-[#3d3d3f]"
            >
              <LogIn size={14} />
              Sign in with Google
            </button>
          ) : (
            <>
              {token && (
                <button
                  type="button"
                  onClick={() => loadServerCart(token)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 text-sm text-[#1d1d1f] transition hover:bg-[#f5f5f7]"
                >
                  <RefreshCw size={13} />
                  Refresh
                </button>
              )}
              <button
                type="button"
                onClick={signOut}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 text-sm text-[#1d1d1f] transition hover:bg-[#f5f5f7]"
              >
                <LogOut size={13} />
                Sign out
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status message */}
      {status && (
        <div className="rounded-2xl border border-black/10 bg-white px-5 py-4">
          <p className="text-[15px] text-[#1d1d1f]">{status}</p>
        </div>
      )}

      {/* Cart panels */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xs font-medium uppercase tracking-widest text-[#6e6e73]">Guest Cart</h3>
            <span className="rounded-full bg-[#f5f5f7] px-2.5 py-0.5 text-xs font-medium text-[#1d1d1f]">
              {localUnits} {localUnits === 1 ? "item" : "items"}
            </span>
          </div>
          <ul className="m-0 list-none p-0">
            {localItems.length === 0 ? (
              <li className="border-t border-black/10 py-3 text-[15px] text-[#6e6e73]">
                No items in guest cart
              </li>
            ) : (
              localItems.map((item) => (
                <li
                  key={item.slug}
                  className="flex items-center justify-between border-t border-black/10 py-3"
                >
                  <span className="text-[15px] text-[#1d1d1f]">{item.itemname}</span>
                  <span className="text-sm font-medium text-[#6e6e73]">&times;{item.quantity}</span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xs font-medium uppercase tracking-widest text-[#6e6e73]">Account Cart</h3>
            <span className="rounded-full bg-[#f5f5f7] px-2.5 py-0.5 text-xs font-medium text-[#1d1d1f]">
              {persistedUnits} {persistedUnits === 1 ? "item" : "items"}
            </span>
          </div>
          <ul className="m-0 list-none p-0">
            {serverItems.length === 0 ? (
              <li className="border-t border-black/10 py-3 text-[15px] text-[#6e6e73]">
                {email ? "No items in account cart" : "Sign in to view saved cart"}
              </li>
            ) : (
              serverItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between border-t border-black/10 py-3"
                >
                  <span className="text-[15px] text-[#1d1d1f]">{item.itemname}</span>
                  <span className="text-sm font-medium text-[#6e6e73]">&times;{item.quantity}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Checkout CTA */}
      <div className="rounded-2xl border border-black/10 bg-[#1d1d1f] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/50">Order Summary</p>
            <p className="font-title mt-1 text-2xl text-white">
              {totalUnits} {totalUnits === 1 ? "unit" : "units"} selected
            </p>
          </div>
          <button
            type="button"
            disabled={syncing || totalUnits === 0}
            onClick={proceedToCheckout}
            className="inline-flex min-h-11 items-center rounded-full bg-white px-6 text-sm font-medium text-[#1d1d1f] transition hover:bg-[#f5f5f7] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {syncing ? "Syncing…" : "Proceed to Checkout"}
          </button>
        </div>
      </div>

    </div>
  );
}
