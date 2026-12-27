import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-amber-400/20 bg-amber-400/[0.06] px-6 py-14 text-center backdrop-blur-md">
      <div className="rounded-full bg-amber-400/10 p-5">
        <AlertTriangle className="h-9 w-9 text-amber-300" strokeWidth={1.5} />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-white">
          Something went wrong
        </h2>
        <p className="mt-1 max-w-md text-sm text-amber-100/70">{message}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-white/10 active:scale-95"
      >
        <RefreshCw className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}
