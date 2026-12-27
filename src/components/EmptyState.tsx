import { CloudOff, MapPin } from 'lucide-react';

interface EmptyStateProps {
  onUseMyLocation: () => void;
  locating: boolean;
}

export default function EmptyState({
  onUseMyLocation,
  locating,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/[0.05] px-6 py-16 text-center backdrop-blur-md">
      <div className="rounded-full bg-sky-500/10 p-5">
        <CloudOff className="h-10 w-10 text-sky-400" strokeWidth={1.5} />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-white">No city selected</h2>
        <p className="mt-1 max-w-sm text-sm text-slate-400">
          Search for any city above to see live weather, or let us find you
          automatically.
        </p>
      </div>
      <button
        type="button"
        onClick={onUseMyLocation}
        disabled={locating}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:from-sky-400 hover:to-blue-500 active:scale-95 disabled:opacity-50"
      >
        <MapPin className="h-4 w-4" />
        {locating ? 'Locating...' : 'Use my location'}
      </button>
    </div>
  );
}
