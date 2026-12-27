import type {
  DailyForecastDay,
  GeoPlace,
  WeatherCondition,
  WeatherData,
} from './types';

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export class WeatherApiError extends Error {
  kind: 'network' | 'not-found' | 'server';
  constructor(kind: 'network' | 'not-found' | 'server', message: string) {
    super(message);
    this.kind = kind;
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherApiError(
      'network',
      'We could not reach the weather service. Please check your internet connection and try again.'
    );
  }
  if (!response.ok) {
    throw new WeatherApiError(
      'server',
      'The weather service is having trouble right now. Please try again in a moment.'
    );
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new WeatherApiError(
      'server',
      'We received an unexpected response from the weather service. Please try again.'
    );
  }
}

interface GeocodeResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    admin1?: string;
    timezone?: string;
  }>;
}

export async function searchCities(query: string): Promise<GeoPlace[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const params = new URLSearchParams({
    name: trimmed,
    count: '6',
    language: 'en',
    format: 'json',
  });
  const data = await fetchJson<GeocodeResponse>(`${GEOCODE_URL}?${params}`);
  return (data.results ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
    country_code: r.country_code,
    admin1: r.admin1,
    timezone: r.timezone,
  }));
}

export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<GeoPlace> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    count: '1',
    language: 'en',
    format: 'json',
  });
  const data = await fetchJson<GeocodeResponse>(
    `${GEOCODE_URL}?${params}`
  );
  const hit = data.results?.[0];
  if (hit) {
    return {
      id: hit.id,
      name: hit.name,
      latitude: hit.latitude,
      longitude: hit.longitude,
      country: hit.country,
      country_code: hit.country_code,
      admin1: hit.admin1,
      timezone: hit.timezone,
    };
  }
  return {
    id: 0,
    name: 'My Location',
    latitude,
    longitude,
  };
}

interface ForecastResponse {
  timezone?: string;
  utc_offset_seconds?: number;
  current?: {
    time?: string;
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
    visibility?: number;
    weather_code?: number;
    is_day?: number;
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: number[];
  };
}

export async function fetchWeather(
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,visibility,weather_code,is_day',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '6',
  });

  const data = await fetchJson<ForecastResponse>(`${FORECAST_URL}?${params}`);

  if (!data.current || !data.daily?.time) {
    throw new WeatherApiError(
      'server',
      'Weather data for this place looks unavailable right now. Please try another city or try again shortly.'
    );
  }

  const current = data.current;
  const daily = data.daily;

  const days: DailyForecastDay[] = (daily.time ?? []).map((date, i) => ({
    date,
    weatherCode: daily.weather_code?.[i] ?? 0,
    tempMax: daily.temperature_2m_max?.[i] ?? 0,
    tempMin: daily.temperature_2m_min?.[i] ?? 0,
    precipitationProbability: daily.precipitation_probability_max?.[i] ?? 0,
  }));

  return {
    current: {
      time: current.time ?? new Date().toISOString(),
      temperature: current.temperature_2m ?? 0,
      apparentTemperature: current.apparent_temperature ?? 0,
      humidity: current.relative_humidity_2m ?? 0,
      windSpeed: current.wind_speed_10m ?? 0,
      windDirection: current.wind_direction_10m ?? 0,
      visibility: current.visibility ?? 0,
      weatherCode: current.weather_code ?? 0,
      isDay: (current.is_day ?? 1) === 1,
    },
    daily: days.slice(0, 5).map((d) => ({ ...d })),
    timezone: data.timezone ?? 'auto',
    utcOffsetSeconds: data.utc_offset_seconds ?? 0,
  };
}

export function describeWeather(code: number): WeatherCondition {
  if (code === 0) return { kind: 'clear', label: 'Clear sky' };
  if (code === 1) return { kind: 'clear', label: 'Mainly clear' };
  if (code === 2) return { kind: 'partly-cloudy', label: 'Partly cloudy' };
  if (code === 3) return { kind: 'cloudy', label: 'Overcast' };
  if (code === 45 || code === 48) return { kind: 'fog', label: 'Foggy' };
  if (code >= 51 && code <= 57) return { kind: 'drizzle', label: 'Drizzle' };
  if (code >= 61 && code <= 65) return { kind: 'rain', label: 'Rain' };
  if (code === 66 || code === 67) return { kind: 'rain', label: 'Freezing rain' };
  if (code >= 71 && code <= 77) return { kind: 'snow', label: 'Snow' };
  if (code === 85 || code === 86) return { kind: 'snow', label: 'Snow showers' };
  if (code === 80) return { kind: 'rain', label: 'Light showers' };
  if (code === 81 || code === 82) return { kind: 'rain', label: 'Showers' };
  if (code === 95) return { kind: 'thunder', label: 'Thunderstorm' };
  if (code === 96 || code === 99)
    return { kind: 'thunder', label: 'Thunderstorm with hail' };
  return { kind: 'cloudy', label: 'Cloudy' };
}

export function getPlaceLabel(place: GeoPlace): string {
  const region = place.admin1 ? `${place.admin1}, ` : '';
  const country = place.country ?? '';
  return `${region}${country}`;
}
