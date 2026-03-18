import type { WeatherCondition } from '../types/weather';

export function getWeatherIcon(condition: WeatherCondition): string {
  const { id } = condition;
  if (id >= 200 && id < 300) return '⛈️';
  if (id >= 300 && id < 400) return '🌦️';
  if (id >= 500 && id < 600) {
    if (id === 511) return '🌨️';
    if (id >= 502) return '🌧️';
    return '🌦️';
  }
  if (id >= 600 && id < 700) return '❄️';
  if (id >= 700 && id < 800) return '🌫️';
  if (id === 800) return '☀️';
  if (id === 801) return '🌤️';
  if (id === 802) return '⛅';
  if (id >= 803) return '☁️';
  return '🌡️';
}

export function getWindDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(degrees / 45) % 8];
}

export function formatTemperature(temp: number, unit: 'metric' | 'imperial'): string {
  return `${temp}°${unit === 'metric' ? 'C' : 'F'}`;
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getBackgroundClass(condition: WeatherCondition): string {
  const { id } = condition;
  if (id >= 200 && id < 300) return 'from-gray-800 via-gray-700 to-gray-600';
  if (id >= 300 && id < 600) return 'from-slate-700 via-slate-600 to-blue-500';
  if (id >= 600 && id < 700) return 'from-blue-100 via-blue-200 to-slate-300';
  if (id >= 700 && id < 800) return 'from-gray-400 via-gray-300 to-gray-200';
  if (id === 800) return 'from-blue-600 via-blue-500 to-sky-400';
  return 'from-blue-500 via-blue-400 to-sky-300';
}
