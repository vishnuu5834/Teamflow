/**
 * Temperature and meteorological unit conversion helpers
 */

export const celsiusToFahrenheit = (celsius) => {
  if (celsius === null || celsius === undefined || isNaN(celsius)) return 0;
  return Math.round((celsius * 9) / 5 + 32);
};

export const fahrenheitToCelsius = (fahrenheit) => {
  if (fahrenheit === null || fahrenheit === undefined || isNaN(fahrenheit)) return 0;
  return Math.round(((fahrenheit - 32) * 5) / 9);
};

export const formatTemperature = (tempInCelsius, unit = 'C') => {
  if (tempInCelsius === null || tempInCelsius === undefined || isNaN(tempInCelsius)) return '--°';
  const val = unit === 'F' ? celsiusToFahrenheit(tempInCelsius) : Math.round(tempInCelsius);
  return `${val}°`;
};

export const formatTempRaw = (tempInCelsius, unit = 'C') => {
  if (tempInCelsius === null || tempInCelsius === undefined || isNaN(tempInCelsius)) return 0;
  return unit === 'F' ? celsiusToFahrenheit(tempInCelsius) : Math.round(tempInCelsius);
};

export const formatWindSpeed = (speedKmh, unit = 'C') => {
  if (speedKmh === null || speedKmh === undefined || isNaN(speedKmh)) return '--';
  if (unit === 'F') {
    // Imperial: mph
    const mph = Math.round(speedKmh * 0.621371);
    return `${mph} mph`;
  }
  // Metric: km/h
  return `${Math.round(speedKmh)} km/h`;
};

export const formatVisibility = (visibilityKm, unit = 'C') => {
  if (visibilityKm === null || visibilityKm === undefined || isNaN(visibilityKm)) return '--';
  if (unit === 'F') {
    const mi = (visibilityKm * 0.621371).toFixed(1);
    return `${mi} mi`;
  }
  return `${Number(visibilityKm).toFixed(1)} km`;
};

export const formatPressure = (hPa, unit = 'C') => {
  if (!hPa || isNaN(hPa)) return '--';
  if (unit === 'F') {
    const inHg = (hPa * 0.02953).toFixed(2);
    return `${inHg} inHg`;
  }
  return `${Math.round(hPa)} hPa`;
};
