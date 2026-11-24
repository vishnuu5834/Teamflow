import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getWeatherData } from '../services/weatherApi';

const WeatherContext = createContext();

const DEFAULT_LOCATION = {
  lat: 35.6762,
  lon: 139.6503,
  name: 'Tokyo',
  country: 'Japan',
  countryCode: 'JP',
};

const INITIAL_FAVORITES = [
  { id: 'fav-tokyo', name: 'Tokyo', country: 'Japan', countryCode: 'JP', lat: 35.6762, lon: 139.6503 },
  { id: 'fav-newyork', name: 'New York', country: 'United States', countryCode: 'US', lat: 40.7128, lon: -74.006 },
  { id: 'fav-london', name: 'London', country: 'United Kingdom', countryCode: 'GB', lat: 51.5074, lon: -0.1278 },
  { id: 'fav-paris', name: 'Paris', country: 'France', countryCode: 'FR', lat: 48.8566, lon: 2.3522 },
  { id: 'fav-sydney', name: 'Sydney', country: 'Australia', countryCode: 'AU', lat: -33.8688, lon: 151.2093 },
];

export const WeatherProvider = ({ children }) => {
  const [currentLocation, setCurrentLocation] = useState(() => {
    try {
      const saved = localStorage.getItem('atmosphere_last_location');
      return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
    } catch {
      return DEFAULT_LOCATION;
    }
  });

  const [unit, setUnit] = useState(() => {
    try {
      return localStorage.getItem('atmosphere_unit') || 'C';
    } catch {
      return 'C';
    }
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('atmosphere_favorites');
      return saved ? JSON.parse(saved) : INITIAL_FAVORITES;
    } catch {
      return INITIAL_FAVORITES;
    }
  });

  const [customApiKey, setCustomApiKey] = useState(() => {
    try {
      return localStorage.getItem('atmosphere_custom_key') || '';
    } catch {
      return '';
    }
  });

  const [apiProvider, setApiProvider] = useState(() => {
    try {
      return localStorage.getItem('atmosphere_api_provider') || 'auto';
    } catch {
      return 'auto';
    }
  });

  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Unit persistence
  const toggleUnit = () => {
    setUnit(prev => {
      const next = prev === 'C' ? 'F' : 'C';
      try {
        localStorage.setItem('atmosphere_unit', next);
      } catch (e) {
        console.warn('Storage failed:', e);
      }
      return next;
    });
  };

  // Favorites persistence
  const toggleFavorite = (location) => {
    setFavorites(prev => {
      const exists = prev.some(
        f => f.name.toLowerCase() === location.name.toLowerCase() &&
             f.country.toLowerCase() === location.country.toLowerCase()
      );
      let updated;
      if (exists) {
        updated = prev.filter(
          f => !(f.name.toLowerCase() === location.name.toLowerCase() &&
                 f.country.toLowerCase() === location.country.toLowerCase())
        );
      } else {
        const newFav = {
          id: `fav-${Date.now()}`,
          name: location.name,
          country: location.country,
          countryCode: location.countryCode || '',
          lat: location.lat,
          lon: location.lon,
        };
        updated = [...prev, newFav];
      }
      try {
        localStorage.setItem('atmosphere_favorites', JSON.stringify(updated));
      } catch (e) {
        console.warn('Storage failed:', e);
      }
      return updated;
    });
  };

  const isFavorite = (cityName) => {
    if (!cityName) return false;
    return favorites.some(f => f.name.toLowerCase() === cityName.toLowerCase());
  };

  // Fetch weather data for target location
  const loadWeather = useCallback(async (loc) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getWeatherData({
        lat: loc.lat,
        lon: loc.lon,
        cityName: loc.name,
        countryName: loc.country,
        countryCode: loc.countryCode,
        customKey: customApiKey,
        provider: apiProvider,
      });
      setWeatherData(data);
      try {
        localStorage.setItem('atmosphere_last_location', JSON.stringify(loc));
      } catch (e) {
        console.warn(e);
      }
    } catch (err) {
      console.error('Failed to load weather data:', err);
      setError('Could not retrieve weather information. Please check your network or try another city.');
    } finally {
      setLoading(false);
    }
  }, [customApiKey, apiProvider]);

  // Load weather when location changes
  useEffect(() => {
    loadWeather(currentLocation);
  }, [currentLocation, loadWeather]);

  const selectLocation = (loc) => {
    setCurrentLocation(loc);
  };

  const refreshWeather = () => {
    loadWeather(currentLocation);
  };

  const updateApiSettings = (key, provider) => {
    setCustomApiKey(key);
    setApiProvider(provider);
    try {
      localStorage.setItem('atmosphere_custom_key', key);
      localStorage.setItem('atmosphere_api_provider', provider);
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <WeatherContext.Provider
      value={{
        weatherData,
        currentLocation,
        unit,
        favorites,
        loading,
        error,
        toggleUnit,
        toggleFavorite,
        isFavorite,
        selectLocation,
        refreshWeather,
        customApiKey,
        apiProvider,
        updateApiSettings,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather must be used within a WeatherProvider');
  }
  return context;
};
