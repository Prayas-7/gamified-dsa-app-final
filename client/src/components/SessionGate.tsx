'use client';

import { Loader2 } from 'lucide-react';
import { useSession } from '../lib/useSession';

export default function SessionGate({ children }: { children: React.ReactNode }) {
  const { status, retry } = useSession();

  if (status === 'ready') return <>{children}</>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center bg-background text-foreground">
      {status === 'checking' ? (
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" aria-label="Loading" />
      ) : (
        <>
          <p className="text-muted-foreground">Cannot reach the server. It may be waking up, so try again in a moment.</p>
          <button onClick={retry} className="px-6 py-2 rounded-xl bg-indigo-600 text-white font-bold">Try again</button>
        </>
      )}
    </div>
  );
}
