import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  parseCurrentWeather,
  groupForecastByDay,
  fetchCurrentWeather,
  fetchForecast,
} from '../services/weatherApi';
import type {
  OpenWeatherCurrentResponse,
  OpenWeatherForecastItem,
} from '../types/weather';

const mockCurrentResponse: OpenWeatherCurrentResponse = {
  name: 'London',
  sys: { country: 'GB', sunrise: 1700000000, sunset: 1700040000 },
  main: { temp: 15.6, feels_like: 13.2, humidity: 72, pressure: 1013 },
  wind: { speed: 4.2, deg: 225 },
  visibility: 8000,
  weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
  dt: 1700020000,
};

const makeForecastItem = (dt: number, temp: number, weatherId = 800): OpenWeatherForecastItem => ({
  dt,
  main: { temp, temp_min: temp - 3, temp_max: temp + 3, humidity: 60 },
  weather: [{ id: weatherId, main: 'Clear', description: 'clear sky', icon: '01d' }],
  wind: { speed: 3.0 },
  pop: 0.1,
});

describe('parseCurrentWeather', () => {
  it('maps API response to CurrentWeather shape', () => {
    const result = parseCurrentWeather(mockCurrentResponse);
    expect(result.city).toBe('London');
    expect(result.country).toBe('GB');
    expect(result.temperature).toBe(16); // rounded from 15.6
    expect(result.feelsLike).toBe(13);
    expect(result.humidity).toBe(72);
    expect(result.windSpeed).toBe(4.2);
    expect(result.windDirection).toBe(225);
    expect(result.pressure).toBe(1013);
    expect(result.visibility).toBe(8); // 8000m → 8km
    expect(result.condition.id).toBe(800);
    expect(result.condition.main).toBe('Clear');
    expect(result.sunrise).toBe(1700000000);
    expect(result.sunset).toBe(1700040000);
    expect(result.timestamp).toBe(1700020000);
  });

  it('rounds temperature values', () => {
    const response = { ...mockCurrentResponse, main: { ...mockCurrentResponse.main, temp: 22.4, feels_like: 21.7 } };
    const result = parseCurrentWeather(response);
    expect(result.temperature).toBe(22);
    expect(result.feelsLike).toBe(22);
  });

  it('converts visibility from meters to km', () => {
    const response = { ...mockCurrentResponse, visibility: 10000 };
    expect(parseCurrentWeather(response).visibility).toBe(10);
  });
});

describe('groupForecastByDay', () => {
  it('groups items by date and returns DailyForecast objects', () => {
    // Use timestamps far in the future (after "today") to ensure they appear in forecast
    const futureTs1 = Math.floor(new Date('2099-01-10T12:00:00Z').getTime() / 1000);
    const futureTs2 = Math.floor(new Date('2099-01-11T12:00:00Z').getTime() / 1000);
    const items = [
      makeForecastItem(futureTs1, 20),
      makeForecastItem(futureTs1 + 3600, 22),
      makeForecastItem(futureTs2, 18),
    ];
    const result = groupForecastByDay(items);
    expect(result.length).toBe(2);
    expect(result[0].tempMax).toBeGreaterThanOrEqual(result[0].tempMin);
  });

  it('limits result to 5 days', () => {
    const items: OpenWeatherForecastItem[] = [];
    // Create items for 7 different future dates
    for (let d = 1; d <= 7; d++) {
      const ts = Math.floor(new Date(`2099-01-${String(d + 10).padStart(2, '0')}T12:00:00Z`).getTime() / 1000);
      items.push(makeForecastItem(ts, 20));
    }
    const result = groupForecastByDay(items);
    expect(result.length).toBeLessThanOrEqual(5);
  });

  it('calculates correct min/max temperatures across a day', () => {
    const baseTs = Math.floor(new Date('2099-06-15T06:00:00Z').getTime() / 1000);
    const items = [
      makeForecastItem(baseTs, 15),      // min_=12, max_=18
      makeForecastItem(baseTs + 21600, 25), // min_=22, max_=28
    ];
    const result = groupForecastByDay(items);
    expect(result[0].tempMin).toBe(12); // min of all temp_min
    expect(result[0].tempMax).toBe(28); // max of all temp_max
  });

  it('skips today in the forecast', () => {
    const todayTs = Math.floor(Date.now() / 1000);
    const items = [makeForecastItem(todayTs, 20)];
    const result = groupForecastByDay(items);
    expect(result.length).toBe(0);
  });
});

describe('fetchCurrentWeather', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns parsed weather on success', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: true,
      json: async () => mockCurrentResponse,
    });
    const result = await fetchCurrentWeather('London', 'metric', 'test-key');
    expect(result.city).toBe('London');
  });

  it('throws with city-not-found message on 404', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ ok: false, status: 404 });
    await expect(fetchCurrentWeather('Zzzxxx', 'metric', 'key')).rejects.toThrow('not found');
  });

  it('throws with invalid-API-key message on 401', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ ok: false, status: 401 });
    await expect(fetchCurrentWeather('London', 'metric', 'bad-key')).rejects.toThrow('Invalid API key');
  });

  it('throws generic error on other status codes', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ ok: false, status: 500 });
    await expect(fetchCurrentWeather('London', 'metric', 'key')).rejects.toThrow('500');
  });
});

describe('fetchForecast', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns grouped forecast on success', async () => {
    const futureTs = Math.floor(new Date('2099-05-20T12:00:00Z').getTime() / 1000);
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        list: [makeForecastItem(futureTs, 20)],
        city: { name: 'Paris', country: 'FR' },
      }),
    });
    const result = await fetchForecast('Paris', 'metric', 'key');
    expect(Array.isArray(result)).toBe(true);
  });

  it('throws on 404', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ ok: false, status: 404 });
    await expect(fetchForecast('Nowhere', 'metric', 'key')).rejects.toThrow('not found');
  });
});
