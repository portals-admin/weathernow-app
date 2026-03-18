import React, { useState, useRef, useEffect } from 'react';
import { geocodeCity, getApiKey } from '../services/weatherApi';

interface Suggestion {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

interface SearchBarProps {
  onSearch: (city: string) => void;
  onDetectLocation: () => void;
  loading: boolean;
}

export function SearchBar({ onSearch, onDetectLocation, loading }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      const apiKey = getApiKey();
      if (!apiKey) return;
      setSuggestionsLoading(true);
      try {
        const results = await geocodeCity(value, apiKey);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch {
        // ignore suggestion errors
      } finally {
        setSuggestionsLoading(false);
      }
    }, 400);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (s: Suggestion) => {
    const cityLabel = `${s.name}, ${s.country}`;
    setQuery(cityLabel);
    onSearch(s.name);
    setShowSuggestions(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={handleChange}
            placeholder="Search for a city..."
            className="w-full px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-white/30 transition-all"
            aria-label="Search city"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
          />
          {suggestionsLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="px-5 py-3 rounded-xl bg-white/30 hover:bg-white/40 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition-all backdrop-blur-sm border border-white/30"
        >
          Search
        </button>
        <button
          type="button"
          onClick={onDetectLocation}
          disabled={loading}
          className="px-4 py-3 rounded-xl bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-all backdrop-blur-sm border border-white/30"
          title="Use my location"
          aria-label="Use my location"
        >
          📍
        </button>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-10 w-full mt-1 bg-slate-800/95 backdrop-blur-sm border border-white/20 rounded-xl shadow-xl overflow-hidden"
        >
          {suggestions.map((s, i) => (
            <li
              key={i}
              role="option"
              aria-selected={false}
              onClick={() => handleSuggestionClick(s)}
              className="px-4 py-3 cursor-pointer hover:bg-white/10 text-white border-b border-white/10 last:border-b-0 transition-colors"
            >
              <span className="font-medium">{s.name}</span>
              <span className="text-white/60 ml-2 text-sm">
                {s.state ? `${s.state}, ` : ''}{s.country}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
