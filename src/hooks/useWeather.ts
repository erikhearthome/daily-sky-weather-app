import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoPlace, TempUnit, WeatherData } from '@/lib/types';
import {
  fetchWeather,
  reverseGeocode,
  searchCities,
  WeatherApiError,
} from '@/lib/weatherApi';

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error';

// Hard cap for the whole detection flow (both accuracy passes combined).
const GEOLOCATION_DEADLINE_MS = 10000;

type LastAction =
  | { kind: 'search'; query: string }
  | { kind: 'location' }
  | null;

class LocationTimeoutError extends Error {
  constructor() {
    super('timeout');
  }
}

function getPosition(options: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

// Safari sometimes never calls either geolocation callback (dismissed
// permission prompt, backgrounded tab, non-secure context), so a wrapper
// timer is the only guarantee the flow always terminates.
function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  onTimeout: () => Error
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(onTimeout()), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function isGeolocationError(err: unknown): err is GeolocationPositionError {
  return (
    typeof err === 'object' &&
    err !== null &&
    typeof (err as GeolocationPositionError).code === 'number' &&
    'PERMISSION_DENIED' in (err as object)
  );
}

function cacheKey(place: GeoPlace): string {
  return `${place.latitude.toFixed(4)},${place.longitude.toFixed(4)}`;
}

export function useWeather(unit: TempUnit) {
  const [place, setPlace] = useState<GeoPlace | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [status, setStatus] = useState<WeatherStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const requestSeq = useRef(0);
  const cache = useRef<Map<string, WeatherData>>(new Map());
  const lastAction = useRef<LastAction>(null);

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
      lastAction.current = { kind: 'search', query };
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
        setErrorMessage(
          err instanceof WeatherApiError
            ? err.message
            : 'Something went wrong while searching. Please try again.'
        );
        setStatus('error');
      }
    },
    [load]
  );

  const detectLocation = useCallback(() => {
    lastAction.current = { kind: 'location' };

    if (!('geolocation' in navigator) || !navigator.geolocation) {
      setStatus('error');
      setErrorMessage(
        'Your browser does not support location detection. Try searching for a city instead.'
      );
      return;
    }

    setLocating(true);
    setStatus('loading');
    setErrorMessage(null);

    const startedAt = Date.now();

    (async () => {
      try {
        let position: GeolocationPosition;
        try {
          // Pass 1: high accuracy (GPS/Wi-Fi), capped so the whole flow
          // still ends within the 10 second deadline.
          position = await withTimeout(
            getPosition({
              enableHighAccuracy: true,
              timeout: 8000,
              maximumAge: 0,
            }),
            GEOLOCATION_DEADLINE_MS,
            () => new LocationTimeoutError()
          );
        } catch (highAccuracyError) {
          const remaining =
            GEOLOCATION_DEADLINE_MS - (Date.now() - startedAt);
          if (remaining <= 500) throw highAccuracyError;
          // Pass 2: lower accuracy (network/IP based) as a fallback.
          position = await withTimeout(
            getPosition({
              enableHighAccuracy: false,
              timeout: Math.max(1000, remaining - 500),
              maximumAge: 5 * 60 * 1000,
            }),
            remaining,
            () => new LocationTimeoutError()
          );
        }

        const { latitude, longitude } = position.coords;

        let resolved: GeoPlace;
        try {
          resolved = await reverseGeocode(latitude, longitude);
        } catch {
          // A name is a nice-to-have; coordinates are enough for weather.
          resolved = {
            id: 0,
            name: 'My Location',
            latitude,
            longitude,
          };
        }

        await load(resolved);
      } catch (err) {
        setPlace(null);
        if (isGeolocationError(err)) {
          if (err.code === err.PERMISSION_DENIED) {
            setErrorMessage(
              'Location access was denied. Allow location access in your browser settings, or search for a city instead.'
            );
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            setErrorMessage(
              'Your location is unavailable right now. Check that location services are on, or search for a city instead.'
            );
          } else {
            setErrorMessage(
              'Finding your location took too long. Try again, or search for a city instead.'
            );
          }
          setStatus('error');
        } else if (err instanceof LocationTimeoutError) {
          setErrorMessage(
            'Finding your location took too long (over 10 seconds). Try again, or search for a city instead.'
          );
          setStatus('error');
        } else if (err instanceof WeatherApiError) {
          setErrorMessage(err.message);
          setStatus('error');
        } else {
          setErrorMessage(
            'Something went wrong while getting your local weather. Please try again.'
          );
          setStatus('error');
        }
      } finally {
        // Always terminates the spinner, success or failure.
        setLocating(false);
      }
    })();
  }, [load]);

  const retry = useCallback(() => {
    const action = lastAction.current;
    if (action?.kind === 'location') {
      detectLocation();
    } else if (action?.kind === 'search') {
      void searchAndLoad(action.query);
    } else if (place) {
      void load(place, { force: true });
    }
  }, [detectLocation, searchAndLoad, load, place]);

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
    locating,
    searchAndLoad,
    detectLocation,
    retry,
    refresh,
  };
}
