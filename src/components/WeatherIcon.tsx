import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import type { WeatherCondition } from '@/lib/types';

interface WeatherIconProps {
  condition: WeatherCondition;
  isDay: boolean;
  className?: string;
}

export default function WeatherIcon({
  condition,
  isDay,
  className = 'h-16 w-16',
}: WeatherIconProps) {
  switch (condition.kind) {
    case 'clear':
      return isDay ? (
        <Sun className={`${className} text-amber-400`} strokeWidth={1.5} />
      ) : (
        <Moon className={`${className} text-sky-200`} strokeWidth={1.5} />
      );
    case 'partly-cloudy':
      return isDay ? (
        <CloudSun className={`${className} text-sky-300`} strokeWidth={1.5} />
      ) : (
        <Cloud className={`${className} text-slate-300`} strokeWidth={1.5} />
      );
    case 'cloudy':
      return <Cloud className={`${className} text-slate-300`} strokeWidth={1.5} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-300`} strokeWidth={1.5} />;
    case 'drizzle':
      return (
        <CloudDrizzle className={`${className} text-sky-300`} strokeWidth={1.5} />
      );
    case 'rain':
      return (
        <CloudRain className={`${className} text-sky-400`} strokeWidth={1.5} />
      );
    case 'snow':
      return (
        <CloudSnow className={`${className} text-cyan-200`} strokeWidth={1.5} />
      );
    case 'thunder':
      return (
        <CloudLightning
          className={`${className} text-yellow-300`}
          strokeWidth={1.5}
        />
      );
    default:
      return <Cloud className={`${className} text-slate-300`} strokeWidth={1.5} />;
  }
}
