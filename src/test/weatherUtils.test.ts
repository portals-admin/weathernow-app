import { describe, it, expect } from 'vitest';
import {
  getWeatherIcon,
  getWindDirection,
  formatTemperature,
  formatTime,
} from '../utils/weatherUtils';
import type { WeatherCondition } from '../types/weather';

function makeCondition(id: number): WeatherCondition {
  return { id, main: 'Test', description: 'test', icon: '01d' };
}

describe('getWeatherIcon', () => {
  it('returns thunderstorm icon for 2xx', () => {
    expect(getWeatherIcon(makeCondition(200))).toBe('⛈️');
    expect(getWeatherIcon(makeCondition(299))).toBe('⛈️');
  });
  it('returns drizzle icon for 3xx', () => {
    expect(getWeatherIcon(makeCondition(300))).toBe('🌦️');
  });
  it('returns rain icons for 5xx', () => {
    expect(getWeatherIcon(makeCondition(500))).toBe('🌦️');
    expect(getWeatherIcon(makeCondition(502))).toBe('🌧️');
    expect(getWeatherIcon(makeCondition(511))).toBe('🌨️');
  });
  it('returns snow icon for 6xx', () => {
    expect(getWeatherIcon(makeCondition(601))).toBe('❄️');
  });
  it('returns fog icon for 7xx', () => {
    expect(getWeatherIcon(makeCondition(741))).toBe('🌫️');
  });
  it('returns sun icon for 800', () => {
    expect(getWeatherIcon(makeCondition(800))).toBe('☀️');
  });
  it('returns partly cloudy for 801', () => {
    expect(getWeatherIcon(makeCondition(801))).toBe('🌤️');
  });
  it('returns cloudy icons for 802+', () => {
    expect(getWeatherIcon(makeCondition(802))).toBe('⛅');
    expect(getWeatherIcon(makeCondition(804))).toBe('☁️');
  });
});

describe('getWindDirection', () => {
  it('returns N for 0 degrees', () => expect(getWindDirection(0)).toBe('N'));
  it('returns E for 90 degrees', () => expect(getWindDirection(90)).toBe('E'));
  it('returns S for 180 degrees', () => expect(getWindDirection(180)).toBe('S'));
  it('returns W for 270 degrees', () => expect(getWindDirection(270)).toBe('W'));
  it('returns NE for 45 degrees', () => expect(getWindDirection(45)).toBe('NE'));
});

describe('formatTemperature', () => {
  it('formats metric temperature', () => {
    expect(formatTemperature(22, 'metric')).toBe('22°C');
  });
  it('formats imperial temperature', () => {
    expect(formatTemperature(72, 'imperial')).toBe('72°F');
  });
  it('handles negative temperatures', () => {
    expect(formatTemperature(-5, 'metric')).toBe('-5°C');
  });
});

describe('formatTime', () => {
  it('returns a non-empty time string', () => {
    const result = formatTime(1700000000);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toMatch(/\d{1,2}:\d{2}/);
  });
});
