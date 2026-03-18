import type {
  CurrentWeather,
  DailyForecast,
  OpenWeatherCurrentResponse,
  OpenWeatherForecastResponse,
  OpenWeatherForecastItem,
} from '../types/weather';

const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

export function getApiKey(): string {
  return import.meta.env.VITE_OPENWEATHER_API_KEY || '';
}

export function parseCurrentWeather(data: OpenWeatherCurrentResponse): CurrentWeather {
  return {
    city: data.name,
    country: data.sys.country,
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windSpeed: data.wind.speed,
    windDirection: data.wind.deg,
    pressure: data.main.pressure,
    visibility: Math.round(data.visibility / 1000),
    condition: {
      id: data.weather[0].id,
      main: data.weather[0].main,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
    },
    sunrise: data.sys.sunrise,
    sunset: data.sys.sunset,
    timestamp: data.dt,
  };
}

export function groupForecastByDay(items: OpenWeatherForecastItem[]): DailyForecast[] {
  const dayMap = new Map<string, OpenWeatherForecastItem[]>();

  items.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dateKey = date.toISOString().split('T')[0];
    if (!dayMap.has(dateKey)) {
      dayMap.set(dateKey, []);
    }
    dayMap.get(dateKey)!.push(item);
  });

  const days: DailyForecast[] = [];
  const today = new Date().toISOString().split('T')[0];

  dayMap.forEach((items, dateKey) => {
    if (dateKey === today) return; // Skip today since we show current weather

    const temps = items.map((i) => i.main.temp);
    const tempMins = items.map((i) => i.main.temp_min);
    const tempMaxs = items.map((i) => i.main.temp_max);
    const humidities = items.map((i) => i.main.humidity);
    const windSpeeds = items.map((i) => i.wind.speed);
    const pops = items.map((i) => i.pop);

    // Use noon forecast if available, else midpoint
    const noonItem = items.find((i) => {
      const h = new Date(i.dt * 1000).getHours();
      return h >= 11 && h <= 13;
    }) || items[Math.floor(items.length / 2)];

    const date = new Date(dateKey + 'T12:00:00');
    const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });

    days.push({
      date: dateKey,
      dayLabel,
      tempMin: Math.round(Math.min(...tempMins)),
      tempMax: Math.round(Math.max(...tempMaxs)),
      condition: {
        id: noonItem.weather[0].id,
        main: noonItem.weather[0].main,
        description: noonItem.weather[0].description,
        icon: noonItem.weather[0].icon,
      },
      humidity: Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length),
      windSpeed: Math.round(windSpeeds.reduce((a, b) => a + b, 0) / windSpeeds.length * 10) / 10,
      precipitation: Math.round(Math.max(...pops) * 100),
    });
  });

  return days.slice(0, 5); // Return up to 5 days
}

export async function fetchCurrentWeather(
  city: string,
  unit: 'metric' | 'imperial',
  apiKey: string
): Promise<CurrentWeather> {
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&units=${unit}&appid=${apiKey}`;
  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`City "${city}" not found. Please check the spelling and try again.`);
    }
    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
    }
    throw new Error(`Weather service error (${response.status}). Please try again.`);
  }

  const data: OpenWeatherCurrentResponse = await response.json();
  return parseCurrentWeather(data);
}

export async function fetchCurrentWeatherByCoords(
  lat: number,
  lon: number,
  unit: 'metric' | 'imperial',
  apiKey: string
): Promise<CurrentWeather> {
  const url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${apiKey}`;
  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
    }
    throw new Error(`Weather service error (${response.status}). Please try again.`);
  }

  const data: OpenWeatherCurrentResponse = await response.json();
  return parseCurrentWeather(data);
}

export async function fetchForecast(
  city: string,
  unit: 'metric' | 'imperial',
  apiKey: string
): Promise<DailyForecast[]> {
  const url = `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&units=${unit}&appid=${apiKey}&cnt=40`;
  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`City "${city}" not found.`);
    }
    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
    }
    throw new Error(`Forecast service error (${response.status}). Please try again.`);
  }

  const data: OpenWeatherForecastResponse = await response.json();
  return groupForecastByDay(data.list);
}

export async function fetchForecastByCoords(
  lat: number,
  lon: number,
  unit: 'metric' | 'imperial',
  apiKey: string
): Promise<DailyForecast[]> {
  const url = `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${apiKey}&cnt=40`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Forecast service error (${response.status}). Please try again.`);
  }

  const data: OpenWeatherForecastResponse = await response.json();
  return groupForecastByDay(data.list);
}

export async function geocodeCity(query: string, apiKey: string): Promise<Array<{ name: string; country: string; state?: string; lat: number; lon: number }>> {
  const url = `${GEO_URL}/direct?q=${encodeURIComponent(query)}&limit=5&appid=${apiKey}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Geocoding error (${response.status})`);
  }

  return response.json();
}
