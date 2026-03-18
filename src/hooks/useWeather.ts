import { useState, useCallback } from 'react';
import type { WeatherState, UserPreferences } from '../types/weather';
import {
  fetchCurrentWeather,
  fetchCurrentWeatherByCoords,
  fetchForecast,
  fetchForecastByCoords,
  getApiKey,
} from '../services/weatherApi';

const PREFS_KEY = 'weathernow_prefs';

function loadPreferences(): UserPreferences {
  try {
    const stored = localStorage.getItem(PREFS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return { unit: 'metric', savedLocations: [], defaultLocation: null };
}

function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function useWeather() {
  const [state, setState] = useState<WeatherState>({
    current: null,
    forecast: [],
    loading: false,
    error: null,
    lastUpdated: null,
  });
  const [preferences, setPreferences] = useState<UserPreferences>(loadPreferences);
  const apiKey = getApiKey();

  const setLoading = () =>
    setState((s) => ({ ...s, loading: true, error: null }));

  const setError = (error: string) =>
    setState((s) => ({ ...s, loading: false, error }));

  const searchByCity = useCallback(
    async (city: string) => {
      if (!apiKey) {
        setError('No API key configured. Please set VITE_OPENWEATHER_API_KEY in your .env file.');
        return;
      }
      setLoading();
      try {
        const [current, forecast] = await Promise.all([
          fetchCurrentWeather(city, preferences.unit, apiKey),
          fetchForecast(city, preferences.unit, apiKey),
        ]);
        setState({ current, forecast, loading: false, error: null, lastUpdated: new Date() });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch weather data.');
      }
    },
    [preferences.unit, apiKey]
  );

  const searchByCoords = useCallback(
    async (lat: number, lon: number) => {
      if (!apiKey) {
        setError('No API key configured. Please set VITE_OPENWEATHER_API_KEY in your .env file.');
        return;
      }
      setLoading();
      try {
        const [current, forecast] = await Promise.all([
          fetchCurrentWeatherByCoords(lat, lon, preferences.unit, apiKey),
          fetchForecastByCoords(lat, lon, preferences.unit, apiKey),
        ]);
        setState({ current, forecast, loading: false, error: null, lastUpdated: new Date() });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch weather data.');
      }
    },
    [preferences.unit, apiKey]
  );

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading();
    navigator.geolocation.getCurrentPosition(
      (pos) => searchByCoords(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        const messages: Record<number, string> = {
          1: 'Location access denied. Please search for a city manually.',
          2: 'Location unavailable. Please search for a city manually.',
          3: 'Location request timed out. Please search for a city manually.',
        };
        setError(messages[err.code] || 'Could not determine your location.');
      },
      { timeout: 10000 }
    );
  }, [searchByCoords]);

  const toggleUnit = useCallback(() => {
    const newPrefs = {
      ...preferences,
      unit: preferences.unit === 'metric' ? 'imperial' : 'metric',
    } as UserPreferences;
    setPreferences(newPrefs);
    savePreferences(newPrefs);
    // Re-fetch with new unit if we have a current location
    if (state.current) {
      const city = state.current.city;
      setTimeout(() => {
        if (!apiKey) return;
        Promise.all([
          fetchCurrentWeather(city, newPrefs.unit, apiKey),
          fetchForecast(city, newPrefs.unit, apiKey),
        ]).then(([current, forecast]) => {
          setState({ current, forecast, loading: false, error: null, lastUpdated: new Date() });
        }).catch((err) => {
          setError(err instanceof Error ? err.message : 'Failed to refresh weather data.');
        });
      }, 0);
    }
  }, [preferences, state.current, apiKey]);

  const saveLocation = useCallback((city: string) => {
    const newPrefs = {
      ...preferences,
      savedLocations: preferences.savedLocations.includes(city)
        ? preferences.savedLocations.filter((l) => l !== city)
        : [...preferences.savedLocations, city],
    };
    setPreferences(newPrefs);
    savePreferences(newPrefs);
  }, [preferences]);

  return {
    state,
    preferences,
    searchByCity,
    searchByCoords,
    detectLocation,
    toggleUnit,
    saveLocation,
  };
}
