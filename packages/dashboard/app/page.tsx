'use client';

import { signIn, signOut, useSession } from 'next-auth/react';

export default function Home() {
  const { data: session, status } = useSession();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-2xl font-semibold">Embedded Chat Config Dashboard</h1>

      {status === 'loading' && <p>Loading...</p>}

      {status === 'unauthenticated' && (
        <button
          className="rounded-full bg-foreground text-background px-5 py-2.5 text-sm font-medium"
          onClick={() => signIn('keycloak')}
        >
          Sign in with Keycloak
        </button>
      )}

      {status === 'authenticated' && session?.user && (
        <div className="flex flex-col items-center gap-3">
          <p>Signed in as {session.user.email ?? session.user.name}</p>
          <p className="text-sm text-foreground/60">
            Widget configuration (allowed origins, LiteLLM keys, LangFlow flows) goes here.
          </p>
          <button
            className="rounded-full border border-foreground/20 px-5 py-2.5 text-sm font-medium"
            onClick={() => signOut()}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
