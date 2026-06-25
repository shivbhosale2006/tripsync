"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Map, Sparkles } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { TripSyncPrototype } from "@/components/TripSyncPrototype";

export function AuthGate() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }

      setUser(data.session?.user ?? null);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function signInWithGoogle() {
    setIsSigningIn(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setIsSigningIn(false);
      console.error(error);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f5ef] px-6 text-slate-950">
        <div className="flex items-center gap-3 rounded-[8px] bg-white px-5 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-700" />
          <p className="text-sm font-semibold">Loading TripSync</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] px-5 py-8 text-slate-950">
        <section className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col justify-between rounded-[8px] bg-white p-6 shadow-sm sm:p-8 lg:grid lg:grid-cols-[1fr_420px] lg:gap-10">
          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-[8px] bg-slate-950 text-white">
                <Sparkles className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-cyan-700">TripSync</p>
              <h1 className="mt-3 max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">
                Plan together. Split clearly. Travel lighter.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
                Private group trips with shared plans, lists, weather tips, announcements, and clean expense splitting.
              </p>
            </div>

            <button
              onClick={signInWithGoogle}
              disabled={isSigningIn}
              className="mt-10 inline-flex h-12 w-full items-center justify-center gap-3 rounded-[8px] bg-slate-950 px-5 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-70 sm:w-fit"
            >
              {isSigningIn ? <Loader2 className="h-5 w-5 animate-spin" /> : <Map className="h-5 w-5" />}
              Continue with Google
            </button>
          </div>

          <div className="mt-10 rounded-[8px] bg-gradient-to-br from-cyan-500 via-sky-500 to-blue-700 p-5 text-white lg:mt-0">
            <div className="rounded-[8px] bg-white/15 p-4 backdrop-blur">
              <p className="text-sm text-white/75">Demo trip</p>
              <h2 className="mt-2 text-2xl font-semibold">Gold Coast Crew</h2>
              <div className="mt-6 space-y-3">
                {["Beach morning", "Theme park day", "Per-head split", "Pinned updates"].map((item) => (
                  <div key={item} className="rounded-[8px] bg-white/15 px-4 py-3 text-sm font-semibold">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return <TripSyncPrototype user={user} onSignOut={signOut} />;
}
