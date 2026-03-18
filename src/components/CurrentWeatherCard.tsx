import type { CurrentWeather, UserPreferences } from '../types/weather';
import { getWeatherIcon, getWindDirection, formatTemperature, formatTime } from '../utils/weatherUtils';

interface CurrentWeatherCardProps {
  weather: CurrentWeather;
  preferences: UserPreferences;
  onSaveLocation: (city: string) => void;
}

export function CurrentWeatherCard({ weather, preferences, onSaveLocation }: CurrentWeatherCardProps) {
  const isSaved = preferences.savedLocations.includes(weather.city);
  const unit = preferences.unit;

  return (
    <div className="bg-white/15 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-xl">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-white">
              {weather.city}, {weather.country}
            </h2>
            <button
              onClick={() => onSaveLocation(weather.city)}
              className="text-2xl hover:scale-110 transition-transform"
              title={isSaved ? 'Remove from saved' : 'Save location'}
              aria-label={isSaved ? 'Remove from saved locations' : 'Save location'}
            >
              {isSaved ? '⭐' : '☆'}
            </button>
          </div>
          <p className="text-white/70 capitalize mt-1">{weather.condition.description}</p>
        </div>
        <div className="text-6xl" aria-hidden="true">
          {getWeatherIcon(weather.condition)}
        </div>
      </div>

      <div className="flex items-end gap-4 mb-6">
        <div className="text-7xl font-bold text-white leading-none">
          {formatTemperature(weather.temperature, unit)}
        </div>
        <div className="text-white/70 text-sm mb-2">
          Feels like {formatTemperature(weather.feelsLike, unit)}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <WeatherDetail
          icon="💧"
          label="Humidity"
          value={`${weather.humidity}%`}
        />
        <WeatherDetail
          icon="💨"
          label="Wind"
          value={`${weather.windSpeed} ${unit === 'metric' ? 'm/s' : 'mph'} ${getWindDirection(weather.windDirection)}`}
        />
        <WeatherDetail
          icon="🌅"
          label="Sunrise"
          value={formatTime(weather.sunrise)}
        />
        <WeatherDetail
          icon="🌇"
          label="Sunset"
          value={formatTime(weather.sunset)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        <WeatherDetail
          icon="🔭"
          label="Visibility"
          value={`${weather.visibility} km`}
        />
        <WeatherDetail
          icon="🌡️"
          label="Pressure"
          value={`${weather.pressure} hPa`}
        />
      </div>
    </div>
  );
}

function WeatherDetail({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="bg-white/10 rounded-xl p-3 text-center">
      <div className="text-xl mb-1" aria-hidden="true">{icon}</div>
      <div className="text-white/60 text-xs uppercase tracking-wide">{label}</div>
      <div className="text-white font-semibold text-sm mt-1">{value}</div>
    </div>
  );
}
