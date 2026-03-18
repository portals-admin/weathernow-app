import type { DailyForecast, UserPreferences } from '../types/weather';
import { getWeatherIcon, formatTemperature } from '../utils/weatherUtils';

interface ForecastCardProps {
  forecast: DailyForecast;
  preferences: UserPreferences;
}

export function ForecastCard({ forecast, preferences }: ForecastCardProps) {
  const unit = preferences.unit;

  return (
    <div className="bg-white/15 backdrop-blur-md rounded-xl p-4 border border-white/20 flex flex-col items-center gap-2 hover:bg-white/20 transition-colors">
      <div className="text-white font-semibold">{forecast.dayLabel}</div>
      <div className="text-3xl" aria-hidden="true">{getWeatherIcon(forecast.condition)}</div>
      <div className="text-white/70 text-xs capitalize text-center">{forecast.condition.description}</div>
      <div className="flex gap-2 text-sm">
        <span className="text-white font-bold">{formatTemperature(forecast.tempMax, unit)}</span>
        <span className="text-white/50">{formatTemperature(forecast.tempMin, unit)}</span>
      </div>
      <div className="flex gap-3 text-xs text-white/60">
        <span>💧 {forecast.humidity}%</span>
        {forecast.precipitation > 0 && <span>🌧️ {forecast.precipitation}%</span>}
      </div>
    </div>
  );
}
