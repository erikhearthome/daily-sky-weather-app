import { CalendarDays, MapPin, RotateCw } from 'lucide-react';
import WeatherIcon from '@/components/WeatherIcon';
import { formatLocalTime, formatTemperature } from '@/lib/format';
import { describeWeather, getPlaceLabel } from '@/lib/weatherApi';
import type { GeoPlace, TempUnit, WeatherData } from '@/lib/types';

interface CurrentCardProps {
  place: GeoPlace;
  weather: WeatherData;
  unit: TempUnit;
  onRefresh: () => void;
  refreshing: boolean;
}

export default function CurrentCard({
  place,
  weather,
  unit,
  onRefresh,
  refreshing,
}: CurrentCardProps) {
  const { current } = weather;
  const condition = describeWeather(current.weatherCode);
  const { time, date } = formatLocalTime(weather.utcOffsetSeconds, unit);

  return (
    <section className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.03] p-6 shadow-xl backdrop-blur-xl sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin className="h-4 w-4 shrink-0 text-sky-400" />
            <h2 className="truncate text-lg font-semibold text-white">
              {place.name}
            </h2>
          </div>
          {(place.country || place.admin1) && (
            <p className="mt-0.5 truncate text-sm text-slate-400">
              {getPlaceLabel(place)}
            </p>
          )}
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
            <CalendarDays className="h-3.5 w-3.5" />
            {date} · {time}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          aria-label="Refresh weather"
          className="rounded-full border border-white/10 bg-white/5 p-2.5 text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-90 disabled:opacity-50"
        >
          <RotateCw
            className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-5">
          <WeatherIcon
            condition={condition}
            isDay={current.isDay}
            className="h-20 w-20 drop-shadow-[0_0_24px_rgba(56,189,248,0.35)]"
          />
          <div>
            <p className="text-6xl font-bold tracking-tight text-white sm:text-7xl">
              {formatTemperature(current.temperature, unit)}
              <span className="text-3xl text-slate-400">°</span>
            </p>
            <p className="mt-1 text-sm font-medium text-sky-300">
              {condition.label}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
