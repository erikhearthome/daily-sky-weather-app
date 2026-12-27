import type { TempUnit } from './types';

export function cToF(celsius: number): number {
  return celsius * (9 / 5) + 32;
}

export function formatTemperature(celsius: number, unit: TempUnit): number {
  const value = unit === 'c' ? celsius : cToF(celsius);
  return Math.round(value);
}

export function formatSpeed(kmh: number, unit: TempUnit): string {
  if (unit === 'c') return `${Math.round(kmh)} km/h`;
  const mph = kmh / 1.609344;
  return `${Math.round(mph)} mph`;
}

export function formatVisibility(meters: number, unit: TempUnit): string {
  if (unit === 'c') {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  const miles = meters / 1609.344;
  return `${miles.toFixed(1)} mi`;
}

export function windDirectionLabel(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return directions[index];
}

export function formatHourFromIso(iso: string): string {
  const timePart = iso.split('T')[1] ?? '00:00';
  const hour = Number(timePart.slice(0, 2));
  if (Number.isNaN(hour)) return '';
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${suffix}`;
}

export function formatLocalTime(
  utcOffsetSeconds: number,
  unit: TempUnit
): { time: string; date: string } {
  const nowUtcMs = Date.now() + utcOffsetSeconds * 1000;
  const formatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
    hour12: unit === 'c' ? false : true,
  });
  const formatted = formatter.format(new Date(nowUtcMs));
  // Intl returns something like "Monday, December 29 at 3:24 PM" (or 24h form).
  const atSplit = formatted.split(' at ');
  let date = formatted;
  let time = formatted;
  if (atSplit.length === 2) {
    [date, time] = atSplit;
  }
  return { date, time };
}

export function formatDayName(dateStr: string): { weekday: string; dayMonth: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(date);
  const dayMonth = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
  return { weekday, dayMonth };
}
