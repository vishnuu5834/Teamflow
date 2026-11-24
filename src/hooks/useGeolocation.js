import { useState } from 'react';
import { useWeather } from '../context/WeatherContext';

export const useGeolocation = () => {
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const { selectLocation } = useWeather();

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocode with Open-Meteo or BigDataCloud
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          let cityName = 'Current Location';
          let countryName = '';
          let countryCode = '';

          if (res.ok) {
            const data = await res.json();
            cityName = data.city || data.locality || data.principalSubdivision || 'Current Location';
            countryName = data.countryName || '';
            countryCode = data.countryCode || '';
          }

          selectLocation({
            lat: latitude,
            lon: longitude,
            name: cityName,
            country: countryName,
            countryCode: countryCode,
          });
        } catch {
          // Still select position even if reverse geocoding fails
          selectLocation({
            lat: latitude,
            lon: longitude,
            name: 'Current Location',
            country: '',
            countryCode: '',
          });
        } finally {
          setGeoLoading(false);
        }
      },
      (error) => {
        setGeoLoading(false);
        let msg = 'Unable to retrieve location.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            msg = 'Location permission was denied. Please allow location access or search by city name.';
            break;
          case error.POSITION_UNAVAILABLE:
            msg = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            msg = 'Location request timed out.';
            break;
        }
        setGeoError(msg);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  return {
    getCurrentLocation,
    geoLoading,
    geoError,
  };
};
