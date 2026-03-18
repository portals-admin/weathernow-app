import { useEffect } from 'react';
import { useWeather } from './hooks/useWeather';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { ForecastSection } from './components/ForecastSection';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage';
import { SavedLocations } from './components/SavedLocations';
import { getBackgroundClass } from './utils/weatherUtils';

function App() {
  const { state, preferences, searchByCity, detectLocation, toggleUnit, saveLocation } = useWeather();

  const bgGradient = state.current
    ? getBackgroundClass(state.current.condition)
    : 'from-blue-700 via-blue-600 to-sky-500';

  useEffect(() => {
    // Try to detect location on first load
    if (!state.current && !state.loading && !state.error) {
      detectLocation();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dismissError = () => {
    // Re-set state with no error — we'll do this via a small trick
    window.location.reload();
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} transition-all duration-1000`}>
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">WeatherNow</h1>
            <p className="text-white/60 text-sm mt-1">Real-time weather worldwide</p>
          </div>
          <button
            onClick={toggleUnit}
            className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-medium transition-all backdrop-blur-sm border border-white/30"
            aria-label={`Switch to ${preferences.unit === 'metric' ? 'imperial' : 'metric'} units`}
          >
            °{preferences.unit === 'metric' ? 'C' : 'F'} → °{preferences.unit === 'metric' ? 'F' : 'C'}
          </button>
        </div>

        {/* Search */}
        <div className="mb-6 space-y-3">
          <SearchBar
            onSearch={searchByCity}
            onDetectLocation={detectLocation}
            loading={state.loading}
          />
          <SavedLocations
            locations={preferences.savedLocations}
            onSelect={searchByCity}
          />
        </div>

        {/* Content */}
        {state.error && (
          <ErrorMessage message={state.error} onDismiss={dismissError} />
        )}

        {state.loading && <LoadingSpinner />}

        {!state.loading && state.current && (
          <div className="space-y-6">
            <CurrentWeatherCard
              weather={state.current}
              preferences={preferences}
              onSaveLocation={saveLocation}
            />
            <ForecastSection
              forecast={state.forecast}
              preferences={preferences}
            />
            {state.lastUpdated && (
              <p className="text-center text-white/40 text-xs">
                Last updated: {state.lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
        )}

        {!state.loading && !state.current && !state.error && (
          <div className="text-center py-16">
            <div className="text-8xl mb-4">🌤️</div>
            <h2 className="text-white text-xl font-semibold mb-2">Welcome to WeatherNow</h2>
            <p className="text-white/60">Search for a city or allow location access to get started.</p>
          </div>
        )}

        {/* API key hint */}
        {!import.meta.env.VITE_OPENWEATHER_API_KEY && (
          <div className="mt-8 bg-yellow-500/20 border border-yellow-400/40 rounded-xl p-4 text-yellow-100 text-sm">
            <strong>Setup required:</strong> Add your OpenWeatherMap API key to a{' '}
            <code className="bg-black/20 px-1 rounded">.env</code> file as{' '}
            <code className="bg-black/20 px-1 rounded">VITE_OPENWEATHER_API_KEY=your_key_here</code>.
            Get a free key at{' '}
            <span className="underline">openweathermap.org</span>.
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
