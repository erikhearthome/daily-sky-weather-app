import { Droplets, Eye, Gauge, Wind } from 'lucide-react';
import type { TempUnit, WeatherData } from '@/lib/types';
import {
  formatSpeed,
  formatTemperature,
  formatVisibility,
  windDirectionLabel,
} from '@/lib/format';

interface CurrentWeatherProps {
  weather: WeatherData;
  unit: TempUnit;
}

export default function CurrentWeather({
  weather,
  unit,
}: CurrentWeatherProps) {
  const { current } = weather;
  const details = [
    {
      label: 'Feels like',
      value: `${formatTemperature(current.apparentTemperature, unit)}°`,
      icon: Gauge,
    },
    {
      label: 'Humidity',
      value: `${Math.round(current.humidity)}%`,
      icon: Droplets,
    },
    {
      label: 'Wind',
      value: `${formatSpeed(current.windSpeed, unit)} ${windDirectionLabel(
        current.windDirection
      )}`,
      icon: Wind,
    },
    {
      label: 'Visibility',
      value: formatVisibility(current.visibility, unit),
      icon: Eye,
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {details.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md transition hover:border-sky-400/30 hover:bg-white/[0.1]"
        >
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            <Icon className="h-4 w-4 text-sky-400" />
            {label}
          </div>
          <p className="mt-2 text-xl font-semibold text-white">{value}</p>
        </div>
      ))}
    </section>
  );
}
