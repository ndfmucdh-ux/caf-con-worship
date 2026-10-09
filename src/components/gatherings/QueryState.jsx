import { Loader2 } from 'lucide-react';
export default function QueryState({ loading, error, retry, children }) {
  if (loading) return <div role="status" className="flex min-h-48 items-center justify-center gap-3 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /> Finding your next gathering…</div>;
  if (error) return <div role="alert" className="rounded-2xl border border-destructive/20 p-8 text-center"><p>We couldn’t load the gatherings.</p><button className="mt-3 min-h-11 underline" onClick={retry}>Try again</button></div>;
  return children;
}