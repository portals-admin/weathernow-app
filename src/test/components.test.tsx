import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CurrentWeatherCard } from '../components/CurrentWeatherCard';
import { ForecastCard } from '../components/ForecastCard';
import { ForecastSection } from '../components/ForecastSection';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';
import { SavedLocations } from '../components/SavedLocations';
import type { CurrentWeather, DailyForecast, UserPreferences } from '../types/weather';

const mockWeather: CurrentWeather = {
  city: 'Paris',
  country: 'FR',
  temperature: 18,
  feelsLike: 16,
  humidity: 65,
  windSpeed: 3.5,
  windDirection: 180,
  pressure: 1015,
  visibility: 10,
  condition: { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' },
  sunrise: 1700000000,
  sunset: 1700040000,
  timestamp: 1700020000,
};

const mockPrefs: UserPreferences = {
  unit: 'metric',
  savedLocations: [],
  defaultLocation: null,
};

const mockForecast: DailyForecast = {
  date: '2099-06-15',
  dayLabel: 'Mon',
  tempMin: 14,
  tempMax: 22,
  condition: { id: 801, main: 'Clouds', description: 'few clouds', icon: '02d' },
  humidity: 55,
  windSpeed: 2.8,
  precipitation: 10,
};

describe('CurrentWeatherCard', () => {
  it('renders city name and country', () => {
    render(
      <CurrentWeatherCard
        weather={mockWeather}
        preferences={mockPrefs}
        onSaveLocation={vi.fn()}
      />
    );
    expect(screen.getByText(/Paris, FR/)).toBeInTheDocument();
  });

  it('renders temperature', () => {
    render(
      <CurrentWeatherCard
        weather={mockWeather}
        preferences={mockPrefs}
        onSaveLocation={vi.fn()}
      />
    );
    expect(screen.getByText('18°C')).toBeInTheDocument();
  });

  it('calls onSaveLocation when star button is clicked', () => {
    const onSave = vi.fn();
    render(
      <CurrentWeatherCard
        weather={mockWeather}
        preferences={mockPrefs}
        onSaveLocation={onSave}
      />
    );
    fireEvent.click(screen.getByLabelText('Save location'));
    expect(onSave).toHaveBeenCalledWith('Paris');
  });

  it('shows filled star for saved location', () => {
    const prefs = { ...mockPrefs, savedLocations: ['Paris'] };
    render(
      <CurrentWeatherCard
        weather={mockWeather}
        preferences={prefs}
        onSaveLocation={vi.fn()}
      />
    );
    expect(screen.getByLabelText('Remove from saved locations')).toBeInTheDocument();
  });

  it('renders humidity and wind details', () => {
    render(
      <CurrentWeatherCard
        weather={mockWeather}
        preferences={mockPrefs}
        onSaveLocation={vi.fn()}
      />
    );
    expect(screen.getByText('65%')).toBeInTheDocument();
    expect(screen.getByText(/3.5 m\/s/)).toBeInTheDocument();
  });
});

describe('ForecastCard', () => {
  it('renders day label', () => {
    render(<ForecastCard forecast={mockForecast} preferences={mockPrefs} />);
    expect(screen.getByText('Mon')).toBeInTheDocument();
  });

  it('renders high and low temperatures', () => {
    render(<ForecastCard forecast={mockForecast} preferences={mockPrefs} />);
    expect(screen.getByText('22°C')).toBeInTheDocument();
    expect(screen.getByText('14°C')).toBeInTheDocument();
  });

  it('renders precipitation chance when > 0', () => {
    render(<ForecastCard forecast={mockForecast} preferences={mockPrefs} />);
    expect(screen.getByText(/10%/)).toBeInTheDocument();
  });
});

describe('ForecastSection', () => {
  it('renders nothing when forecast is empty', () => {
    const { container } = render(<ForecastSection forecast={[]} preferences={mockPrefs} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders all forecast cards', () => {
    const forecasts = [mockForecast, { ...mockForecast, date: '2099-06-16', dayLabel: 'Tue' }];
    render(<ForecastSection forecast={forecasts} preferences={mockPrefs} />);
    expect(screen.getAllByText(/Mon|Tue/)).toHaveLength(2);
  });

  it('renders 5-Day Forecast heading', () => {
    render(<ForecastSection forecast={[mockForecast]} preferences={mockPrefs} />);
    expect(screen.getByText('5-Day Forecast')).toBeInTheDocument();
  });
});

describe('LoadingSpinner', () => {
  it('renders with accessible label', () => {
    render(<LoadingSpinner />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText(/Fetching weather data/)).toBeInTheDocument();
  });
});

describe('ErrorMessage', () => {
  it('renders error text', () => {
    render(<ErrorMessage message="City not found" onDismiss={vi.fn()} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('City not found')).toBeInTheDocument();
  });

  it('calls onDismiss when dismiss button is clicked', () => {
    const onDismiss = vi.fn();
    render(<ErrorMessage message="Error" onDismiss={onDismiss} />);
    fireEvent.click(screen.getByLabelText('Dismiss error'));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

describe('SavedLocations', () => {
  it('renders nothing when locations is empty', () => {
    const { container } = render(<SavedLocations locations={[]} onSelect={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders saved location buttons', () => {
    render(<SavedLocations locations={['London', 'Tokyo']} onSelect={vi.fn()} />);
    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText('Tokyo')).toBeInTheDocument();
  });

  it('calls onSelect when a location is clicked', () => {
    const onSelect = vi.fn();
    render(<SavedLocations locations={['Berlin']} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Berlin'));
    expect(onSelect).toHaveBeenCalledWith('Berlin');
  });
});
