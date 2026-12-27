import { useState } from 'react';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import CurrentCard from '@/components/CurrentCard';
import CurrentWeather from '@/components/CurrentWeather';
import Forecast from '@/components/Forecast';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import EmptyState from '@/components/EmptyState';
import { useTheme, useTempUnit } from '@/hooks/usePreferences';
import { useWeather } from '@/hooks/useWeather';
import type { GeoPlace } from '@/lib/types';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { unit, toggleUnit } = useTempUnit();
  const {
    place,
    weather,
    status,
    errorMessage,
    searchAndLoad,
    useMyLocation,
    refresh,
  } = useWeather(unit);
  const [locating, setLocating] = useState(false);

  const handleUseMyLocation = () => {
    setLocating(true);
    useMyLocation();
    window.setTimeout(() => setLocating(false), 1200);
  };

  const handleSelect = (selected: GeoPlace) => {
    void searchAndLoad(selected.name);
  };

  const showWeather = weather && place;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-navy-950 text-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-32 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-sky-500/15 blur-[140px]" />
        <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute right-0 top-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-[110px]" />
      </div>

      <main className="relative mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          unit={unit}
          onToggleUnit={toggleUnit}
        />

        <SearchBar
          onSelect={handleSelect}
          onUseMyLocation={handleUseMyLocation}
          locating={locating}
          disabled={status === 'loading'}
        />

        {status === 'loading' && <LoadingState />}

        {status === 'error' && errorMessage && (
          <ErrorState
            message={errorMessage}
            onRetry={() => {
              if (place) {
                void searchAndLoad(place.name);
              }
            }}
          />
        )}

        {status === 'idle' && !showWeather && (
          <EmptyState
            onUseMyLocation={handleUseMyLocation}
            locating={locating}
          />
        )}

        {showWeather && status !== 'loading' && status !== 'error' && (
          <div className="flex flex-col gap-6">
            <CurrentCard
              place={place}
              weather={weather}
              unit={unit}
              onRefresh={refresh}
              refreshing={false}
            />
            <CurrentWeather weather={weather} unit={unit} />
            <Forecast daily={weather.daily} unit={unit} />
          </div>
        )}

        <footer className="mt-auto pt-4 text-center text-xs text-slate-500">
          Powered by Open-Meteo · Live weather data
        </footer>
      </main>
    </div>
  );
}
