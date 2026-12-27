export default function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/[0.05] px-6 py-16 backdrop-blur-md">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-sky-400/20 border-t-sky-400" />
        <div className="absolute inset-2 animate-pulse rounded-full bg-sky-400/10" />
      </div>
      <p className="text-sm font-medium text-slate-300">
        Fetching the latest weather...
      </p>
    </div>
  );
}
