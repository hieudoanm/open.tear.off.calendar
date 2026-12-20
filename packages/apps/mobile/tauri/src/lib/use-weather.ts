'use client';

import { useCallback, useEffect, useState } from 'react';
import type {
  LocationSetting,
  WeatherSnapshot,
  WeatherStatus,
} from '@open-tear-off-calendar/calendar';
import { weatherCacheKey } from '@open-tear-off-calendar/calendar';

type OpenMeteoResponse = {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    weather_code?: number;
    wind_speed_10m?: number;
  };
  daily?: {
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: (number | null)[];
    uv_index_max?: (number | null)[];
  };
  hourly?: {
    temperature_2m?: (number | null)[];
    precipitation_probability?: (number | null)[];
  };
};

const readCache = (location: LocationSetting): WeatherSnapshot | null => {
  try {
    const raw = localStorage.getItem(weatherCacheKey(location));
    return raw ? (JSON.parse(raw) as WeatherSnapshot) : null;
  } catch {
    return null;
  }
};

const writeCache = (
  location: LocationSetting,
  weather: WeatherSnapshot
): void => {
  try {
    localStorage.setItem(weatherCacheKey(location), JSON.stringify(weather));
  } catch {}
};

const parseWeather = (payload: OpenMeteoResponse): WeatherSnapshot => {
  const current = payload.current;
  if (
    typeof current?.temperature_2m !== 'number' ||
    typeof current.relative_humidity_2m !== 'number' ||
    typeof current.apparent_temperature !== 'number' ||
    typeof current.weather_code !== 'number' ||
    typeof current.wind_speed_10m !== 'number'
  ) {
    throw new Error('Incomplete weather response');
  }

  return {
    temperature: current.temperature_2m,
    apparentTemperature: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    weatherCode: current.weather_code,
    high: payload.daily?.temperature_2m_max?.[0] ?? current.temperature_2m,
    low: payload.daily?.temperature_2m_min?.[0] ?? current.temperature_2m,
    precipitationProbability:
      typeof payload.daily?.precipitation_probability_max?.[0] === 'number'
        ? payload.daily.precipitation_probability_max[0]
        : null,
    uvIndexMax:
      typeof payload.daily?.uv_index_max?.[0] === 'number'
        ? payload.daily.uv_index_max[0]
        : null,
    usAqi: null,
    pm25: null,
    hourlyTemperature: payload.hourly?.temperature_2m?.slice(0, 24) ?? [],
    hourlyPrecipitationProbability:
      payload.hourly?.precipitation_probability?.slice(0, 24) ?? [],
    updatedAt: new Date().toISOString(),
  };
};

export const useWeather = (
  location: LocationSetting,
  isOnline: boolean,
  enabled: boolean
) => {
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [status, setStatus] = useState<WeatherStatus>('idle');
  const [refreshIndex, setRefreshIndex] = useState(0);

  const refresh = useCallback(() => {
    setRefreshIndex((index) => index + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let controller: AbortController | null = null;

    const applyOfflineState = () => {
      const cached = readCache(location);
      setWeather(cached);
      setStatus(cached ? 'cached' : 'offline');
    };

    const load = async () => {
      if (!navigator.onLine) {
        applyOfflineState();
        return;
      }

      controller?.abort();
      controller = new AbortController();
      setStatus((current) => (current === 'live' ? current : 'loading'));

      try {
        const params = new URLSearchParams({
          latitude: String(location.lat),
          longitude: String(location.lng),
          current:
            'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
          daily:
            'temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max',
          hourly: 'temperature_2m,precipitation_probability',
          forecast_days: '1',
          timezone: 'auto',
        });
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params}`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error('Weather request failed');
        const snapshot = parseWeather(
          (await response.json()) as OpenMeteoResponse
        );
        try {
          const airQualityParams = new URLSearchParams({
            latitude: String(location.lat),
            longitude: String(location.lng),
            current: 'us_aqi,pm2_5',
            timezone: 'auto',
          });
          const airQualityResponse = await fetch(
            `https://air-quality-api.open-meteo.com/v1/air-quality?${airQualityParams}`,
            { signal: controller.signal }
          );
          if (airQualityResponse.ok) {
            const airQuality = (await airQualityResponse.json()) as {
              current?: { us_aqi?: number; pm2_5?: number };
            };
            snapshot.usAqi =
              typeof airQuality.current?.us_aqi === 'number'
                ? airQuality.current.us_aqi
                : null;
            snapshot.pm25 =
              typeof airQuality.current?.pm2_5 === 'number'
                ? airQuality.current.pm2_5
                : null;
          }
        } catch {}
        if (cancelled) return;
        writeCache(location, snapshot);
        setWeather(snapshot);
        setStatus('live');
      } catch (error) {
        if (cancelled || error instanceof DOMException) return;
        const cached = readCache(location);
        setWeather(cached);
        setStatus(cached ? 'cached' : 'error');
      }
    };

    if (!isOnline) {
      applyOfflineState();
    } else {
      void load();
    }

    const interval = window.setInterval(
      () => {
        if (navigator.onLine) void load();
      },
      30 * 60 * 1000
    );

    return () => {
      cancelled = true;
      controller?.abort();
      window.clearInterval(interval);
    };
  }, [enabled, isOnline, location, refreshIndex]);

  return { weather, status, refresh };
};
