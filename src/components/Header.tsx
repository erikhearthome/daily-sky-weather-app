import { Moon, Sun } from 'lucide-react';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  unit: 'c' | 'f';
  onToggleUnit: () => void;
}

export default function Header({
  theme,
  onToggleTheme,
  unit,
  onToggleUnit,
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/25">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M17.5 19a4.5 4.5 0 1 0 0-9h-1.8A7 7 0 1 0 8 19h9.5z" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            DailySky
          </h1>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-sky-400">
            Weather
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleUnit}
          aria-label={`Switch to ${unit === 'c' ? 'Fahrenheit' : 'Celsius'}`}
          className="flex items-center rounded-full border border-white/10 bg-white/5 p-1 text-xs font-bold shadow backdrop-blur transition hover:bg-white/10"
        >
          <span
            className={`rounded-full px-2.5 py-1 transition ${
              unit === 'c'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-400'
            }`}
          >
            °C
          </span>
          <span
            className={`rounded-full px-2.5 py-1 transition ${
              unit === 'f'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-400'
            }`}
          >
            °F
          </span>
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="rounded-full border border-white/10 bg-white/5 p-2.5 text-slate-300 shadow backdrop-blur transition hover:bg-white/10 hover:text-white active:scale-90"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-300" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
}
