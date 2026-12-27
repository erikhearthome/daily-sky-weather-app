import WeatherIcon from '@/components/WeatherIcon';
import { formatTemperature } from '@/lib/format';
import { describeWeather } from '@/lib/weatherApi';
import type { DailyForecastDay, TempUnit } from '@/lib/types';

interface ForecastProps {
  daily: DailyForecastDay[];
  unit: TempUnit;
}

export default function Forecast({ daily, unit }: ForecastProps) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
        5-Day Forecast
      </h2>
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {daily.map((day) => {
          const condition = describeWeather(day.weatherCode);
          return (
            <div
              key={day.date}
              className="flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.07] px-1 py-4 text-center backdrop-blur-md transition hover:-translate-y-0.5 hover:border-sky-400/30 hover:bg-white/[0.1]"
            >
              <span className="text-xs font-semibold text-slate-300">
                {formatDay(day.date)}
              </span>
              <WeatherIcon
                condition={condition}
                isDay
                className="my-1 h-9 w-9"
              />
              <span
                className="text-[11px] leading-tight text-slate-400"
                title={condition.label}
              >
                {condition.label}
              </span>
              <div className="mt-1 flex w-full items-baseline justify-center gap-1.5 text-sm">
                <span className="font-semibold text-white">
                  {formatTemperature(day.tempMax, unit)}°
                </span>
                <span className="text-xs text-slate-400">
                  {formatTemperature(day.tempMin, unit)}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function formatDay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(date);
}
