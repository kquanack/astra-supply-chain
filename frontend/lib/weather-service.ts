
/**
 * ASTRA Weather Service
 * Development provider: Open-Meteo
 *
 * IMPORTANT:
 * Public Open-Meteo access is for development/prototyping.
 * Arrange commercial access before production deployment.
 */

export type WeatherForecast = {
  latitude: number;
  longitude: number;
  timezone: string;
  hourly: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    precipitation_probability: number[];
    precipitation: number[];
    cloud_cover: number[];
    visibility: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    wind_gusts_10m: number[];
    thunderstorm_probability?: number[];
  };
};

export type MarineForecast = {
  latitude: number;
  longitude: number;
  timezone: string;
  hourly: {
    time: string[];
    wave_height: number[];
    wave_direction: number[];
    wave_period: number[];
    swell_wave_height: number[];
    ocean_current_velocity?: number[];
    ocean_current_direction?: number[];
  };
};

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const MARINE_URL = "https://marine-api.open-meteo.com/v1/marine";

async function fetchWeatherData<T>(
  url: string,
  latitude: number,
  longitude: number
): Promise<T> {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Invalid weather coordinates.");
  }

  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Weather API request failed: ${response.status} ${response.statusText}`
    );
  }

  return (await response.json()) as T;
}

/**
 * Fetch atmospheric weather forecast for one location.
 */
export async function getWeatherForecast(
  latitude: number,
  longitude: number
): Promise<WeatherForecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "precipitation_probability",
      "precipitation",
      "cloud_cover",
      "visibility",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
      "thunderstorm_probability",
    ].join(","),
    forecast_days: "3",
    timezone: "UTC",
  });

  return fetchWeatherData<WeatherForecast>(
    `${FORECAST_URL}?${params.toString()}`,
    latitude,
    longitude
  );
}

/**
 * Fetch marine forecast for one ocean location.
 */
export async function getMarineForecast(
  latitude: number,
  longitude: number
): Promise<MarineForecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: [
      "wave_height",
      "wave_direction",
      "wave_period",
      "swell_wave_height",
      "ocean_current_velocity",
      "ocean_current_direction",
    ].join(","),
    forecast_days: "3",
    timezone: "UTC",
  });

  return fetchWeatherData<MarineForecast>(
    `${MARINE_URL}?${params.toString()}`,
    latitude,
    longitude
  );
}
