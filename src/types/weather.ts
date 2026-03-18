export interface Coordinates {
  lat: number;
  lon: number;
}

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface CurrentWeather {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  visibility: number;
  condition: WeatherCondition;
  sunrise: number;
  sunset: number;
  timestamp: number;
}

export interface ForecastItem {
  timestamp: number;
  temperature: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  condition: WeatherCondition;
  windSpeed: number;
  precipitation: number;
}

export interface DailyForecast {
  date: string;
  dayLabel: string;
  tempMin: number;
  tempMax: number;
  condition: WeatherCondition;
  humidity: number;
  windSpeed: number;
  precipitation: number;
}

export interface WeatherState {
  current: CurrentWeather | null;
  forecast: DailyForecast[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

export interface UserPreferences {
  unit: 'metric' | 'imperial';
  savedLocations: string[];
  defaultLocation: string | null;
}

// Raw API response types
export interface OpenWeatherCurrentResponse {
  name: string;
  sys: { country: string; sunrise: number; sunset: number };
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
  };
  wind: { speed: number; deg: number };
  visibility: number;
  weather: Array<{ id: number; main: string; description: string; icon: string }>;
  dt: number;
}

export interface OpenWeatherForecastItem {
  dt: number;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  weather: Array<{ id: number; main: string; description: string; icon: string }>;
  wind: { speed: number };
  pop: number;
}

export interface OpenWeatherForecastResponse {
  list: OpenWeatherForecastItem[];
  city: { name: string; country: string };
}
