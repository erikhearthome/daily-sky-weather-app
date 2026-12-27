import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoPlace, TempUnit, WeatherData } from '@/lib/types';
import { fetchWeather, reverseGeocode, searchCities } from '@/lib/weatherApi';
import { WeatherApiError } from '@/lib/weatherApi';

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error';

interface Coords {
  latitude: number;
  longitude: number;
}

function cacheKey(place: GeoPlace): string {
  return `${place.latitude.toFixed(4)},${place.longitude.toFixed(4)}`;
}

export function useWeather(unit: TempUnit) {
  const [place, setPlace] = useState<GeoPlace | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [status, setStatus] = useState<WeatherStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const requestSeq = useRef(0);
  const cache = useRef<Map<string, WeatherData>>(new Map());

  const load = useCallback(
    async (target: GeoPlace, { force = false }: { force?: boolean } = {}) => {
      const key = cacheKey(target);
      const cached = cache.current.get(key);
      if (cached && !force) {
        setPlace(target);
        setWeather(cached);
        setStatus('success');
        setErrorMessage(null);
        return;
      }

      const seq = ++requestSeq.current;
      setPlace(target);
      setStatus('loading');
      setErrorMessage(null);

      try {
        const data = await fetchWeather(target.latitude, target.longitude);
        if (seq !== requestSeq.current) return;
        cache.current.set(key, data);
        setWeather(data);
        setStatus('success');
      } catch (err) {
        if (seq !== requestSeq.current) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Something went wrong while fetching the weather. Please try again.';
        setErrorMessage(message);
        setStatus('error');
      }
    },
    []
  );

  const searchAndLoad = useCallback(
    async (query: string) => {
      setStatus('loading');
      setErrorMessage(null);
      try {
        const results = await searchCities(query);
        if (results.length === 0) {
          setPlace(null);
          setWeather(null);
          setErrorMessage(
            `We couldn't find "${query.trim()}". Check the spelling or try a nearby larger city.`
          );
          setStatus('error');
          return;
        }
        await load(results[0]);
      } catch (err) {
        if (err instanceof WeatherApiError) {
          setErrorMessage(err.message);
          setStatus('error');
        } else {
          setErrorMessage(
            'Something went wrong while searching. Please try again.'
          );
          setStatus('error');
        }
      }
    },
    [load]
  );

  const useMyLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setErrorMessage(
        'Your browser does not support location detection. Try searching for a city instead.'
      );
      return;
    }
    setStatus('loading');
    setErrorMessage(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords: Coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        const resolved = await reverseGeocode(coords.latitude, coords.longitude);
        await load(resolved);
      },
      (error) => {
        setStatus('error');
        if (error.code === error.PERMISSION_DENIED) {
          setErrorMessage(
            'Location access was denied. You can search for a city instead.'
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setErrorMessage(
            'Your location is unavailable right now. Try searching for a city instead.'
          );
        } else {
          setErrorMessage(
            'Finding your location took too long. Try searching for a city instead.'
          );
        }
      },
      { timeout: 10000, maximumAge: 5 * 60 * 1000 }
    );
  }, [load]);

  const refresh = useCallback(() => {
    if (place) void load(place, { force: true });
  }, [place, load]);

  useEffect(() => {
    if (!weather) return;
    void load(place!, { force: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit]);

  return {
    place,
    weather,
    status,
    errorMessage,
    searchAndLoad,
    useMyLocation,
    refresh,
  };
}
