import type { DailyForecast, UserPreferences } from '../types/weather';
import { ForecastCard } from './ForecastCard';

interface ForecastSectionProps {
  forecast: DailyForecast[];
  preferences: UserPreferences;
}

export function ForecastSection({ forecast, preferences }: ForecastSectionProps) {
  if (forecast.length === 0) return null;

  return (
    <div>
      <h3 className="text-white/80 font-semibold uppercase tracking-wider text-sm mb-3">
        5-Day Forecast
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {forecast.map((day) => (
          <ForecastCard key={day.date} forecast={day} preferences={preferences} />
        ))}
      </div>
    </div>
  );
}
