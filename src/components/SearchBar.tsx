import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search } from 'lucide-react';
import type { GeoPlace } from '@/lib/types';
import { getPlaceLabel } from '@/lib/weatherApi';
import { searchCities } from '@/lib/weatherApi';

interface SearchBarProps {
  onSelect: (place: GeoPlace) => void;
  onUseMyLocation: () => void;
  locating: boolean;
  disabled?: boolean;
}

export default function SearchBar({
  onSelect,
  onUseMyLocation,
  locating,
  disabled,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const debounceRef = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setNotFound(false);
      return;
    }
    setSearching(true);
    debounceRef.current = window.setTimeout(async () => {
      try {
        const found = await searchCities(trimmed);
        setResults(found);
        setNotFound(found.length === 0);
        setOpen(true);
      } catch {
        setResults([]);
        setNotFound(false);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [query]);

  const pick = (place: GeoPlace) => {
    onSelect(place);
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (results.length > 0) {
      pick(results[0]);
      return;
    }
    pick({ id: 0, name: trimmed, latitude: 0, longitude: 0, country: '' });
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <form onSubmit={submitSearch} className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search any city worldwide..."
          disabled={disabled}
          aria-label="Search for a city"
          autoComplete="off"
          className="w-full rounded-2xl border border-white/10 bg-white/10 py-3.5 pl-12 pr-24 text-[15px] text-white placeholder:text-slate-400 shadow-lg backdrop-blur-xl transition focus:border-sky-400/60 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-sky-400/30 disabled:opacity-50"
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-2">
          {searching && (
            <Loader2 className="h-5 w-5 animate-spin text-sky-300" />
          )}
          <button
            type="submit"
            disabled={disabled || !query.trim()}
            className="rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:from-sky-400 hover:to-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Search
          </button>
        </div>
      </form>

      {open && (results.length > 0 || notFound) && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 shadow-2xl backdrop-blur-xl">
          {notFound ? (
            <p className="px-4 py-4 text-sm text-slate-400">
              No cities match "{query.trim()}".
            </p>
          ) : (
            <ul>
              {results.map((place) => (
                <li key={`${place.id}-${place.latitude}`}>
                  <button
                    type="button"
                    onClick={() => pick(place)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-sky-500/10"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-sky-400" />
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-medium text-white">
                        {place.name}
                      </span>
                      <span className="block truncate text-xs text-slate-400">
                        {getPlaceLabel(place) || place.name}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onUseMyLocation}
        disabled={locating || disabled}
        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-sky-200 shadow-sm backdrop-blur transition hover:bg-white/10 hover:text-sky-100 active:scale-95 disabled:opacity-50"
      >
        {locating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MapPin className="h-4 w-4" />
        )}
        {locating ? 'Locating...' : 'Use my location'}
      </button>
    </div>
  );
}
