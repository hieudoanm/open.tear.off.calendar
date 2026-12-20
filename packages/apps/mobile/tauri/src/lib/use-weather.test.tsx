// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useWeather } from '@/lib/use-weather';
import { weatherCacheKey } from '@open-tear-off-calendar/calendar';
import type { LocationSetting } from '@open-tear-off-calendar/calendar';

const HANOI: LocationSetting = { lat: 21.0285, lng: 105.8542, label: 'Hanoi' };

const weatherPayload = {
  current: {
    temperature_2m: 28.5,
    relative_humidity_2m: 70,
    apparent_temperature: 31.2,
    weather_code: 2,
    wind_speed_10m: 12.5,
  },
  daily: {
    temperature_2m_max: [30],
    temperature_2m_min: [22],
    precipitation_probability_max: [40],
    uv_index_max: [7.5],
  },
  hourly: {
    temperature_2m: Array.from({ length: 24 }, (_, index) => 20 + index),
    precipitation_probability: Array.from({ length: 24 }, () => 10),
  },
};

const aqiPayload = {
  current: { us_aqi: 55, pm2_5: 12.3 },
};

const mockFetchSequence = (payloads: Array<unknown>) => {
  let index = 0;
  return vi.fn(() => {
    const payload = payloads[Math.min(index, payloads.length - 1)];
    index += 1;
    if (payload instanceof Error) {
      return Promise.reject(payload);
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(payload),
    } as Response);
  });
};

describe('useWeather', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', mockFetchSequence([weatherPayload, aqiPayload]));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('stays idle when disabled', () => {
    const { result } = renderHook(() => useWeather(HANOI, true, false));
    expect(result.current.status).toBe('idle');
    expect(result.current.weather).toBeNull();
  });

  it('loads live weather with parsed fields', async () => {
    const { result } = renderHook(() => useWeather(HANOI, true, true));
    await waitFor(() => expect(result.current.status).toBe('live'));
    expect(result.current.weather?.temperature).toBe(28.5);
    expect(result.current.weather?.high).toBe(30);
    expect(result.current.weather?.low).toBe(22);
    expect(result.current.weather?.precipitationProbability).toBe(40);
    expect(result.current.weather?.uvIndexMax).toBe(7.5);
    expect(result.current.weather?.hourlyTemperature).toHaveLength(24);
  });

  it('merges air quality data when available', async () => {
    const { result } = renderHook(() => useWeather(HANOI, true, true));
    await waitFor(() => expect(result.current.weather?.usAqi).toBe(55));
    expect(result.current.weather?.pm25).toBe(12.3);
  });

  it('survives air quality failure without losing weather', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchSequence([weatherPayload, new Error('aqi down')])
    );
    const { result } = renderHook(() => useWeather(HANOI, true, true));
    await waitFor(() => expect(result.current.status).toBe('live'));
    expect(result.current.weather?.temperature).toBe(28.5);
    expect(result.current.weather?.usAqi).toBeNull();
  });

  it('caches successful responses per location', async () => {
    const { result } = renderHook(() => useWeather(HANOI, true, true));
    await waitFor(() => expect(result.current.status).toBe('live'));
    const cached = localStorage.getItem(weatherCacheKey(HANOI));
    expect(cached).not.toBeNull();
    expect(JSON.parse(cached!).temperature).toBe(28.5);
  });

  it('falls back to cache when offline', async () => {
    localStorage.setItem(
      weatherCacheKey(HANOI),
      JSON.stringify({ ...weatherPayload.current, temperature: 18 })
    );
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const { result } = renderHook(() => useWeather(HANOI, false, true));
    await waitFor(() => expect(result.current.status).toBe('cached'));
    expect(result.current.weather?.temperature).toBe(18);
  });

  it('reports offline state without cache or network', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const { result } = renderHook(() => useWeather(HANOI, false, true));
    await waitFor(() => expect(result.current.status).toBe('offline'));
    expect(result.current.weather).toBeNull();
  });

  it('reports error state when the request fails without cache', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('down')))
    );
    const { result } = renderHook(() => useWeather(HANOI, true, true));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.weather).toBeNull();
  });

  it('falls back to cache when the request fails with cache present', async () => {
    localStorage.setItem(
      weatherCacheKey(HANOI),
      JSON.stringify({ temperature: 15 })
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('down')))
    );
    const { result } = renderHook(() => useWeather(HANOI, true, true));
    await waitFor(() => expect(result.current.status).toBe('cached'));
    expect(result.current.weather?.temperature).toBe(15);
  });

  it('refresh triggers a refetch', async () => {
    const fetchMock = mockFetchSequence([weatherPayload, aqiPayload]);
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useWeather(HANOI, true, true));
    await waitFor(() => expect(result.current.status).toBe('live'));
    const callsBefore = fetchMock.mock.calls.length;
    act(() => result.current.refresh());
    await waitFor(() =>
      expect(fetchMock.mock.calls.length).toBeGreaterThan(callsBefore)
    );
  });
});
