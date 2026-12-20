'use client';

import type { FC, FormEvent } from 'react';
import { useState } from 'react';
import {
  PiArrowClockwise,
  PiCrosshair,
  PiDrop,
  PiSunHorizon,
  PiThermometer,
  PiWind,
} from 'react-icons/pi';
import type { SunTimes } from '@/lib/astronomy';
import type {
  LocationSetting,
  WeatherSnapshot,
  WeatherStatus,
} from '@open-tear-off-calendar/calendar';
import {
  formatShortTime,
  roundCoordinate,
  weatherLabel,
} from '@open-tear-off-calendar/calendar';
import type { Messages } from '@open-tear-off-calendar/calendar';

const HourlySparkline: FC<{
  temperature: (number | null)[];
  precipitation: (number | null)[];
  temperatureLabel: string;
  precipitationLabel: string;
  title: string;
}> = ({
  temperature,
  precipitation,
  temperatureLabel,
  precipitationLabel,
  title,
}) => {
  const values = temperature
    .map((value, index) => ({ value, index }))
    .filter(
      (point): point is { value: number; index: number } =>
        typeof point.value === 'number'
    );
  if (values.length < 2) return null;
  const minimum = Math.min(...values.map((point) => point.value));
  const maximum = Math.max(...values.map((point) => point.value));
  const range = maximum - minimum || 1;
  const width = 100;
  const height = 34;
  const points = values
    .map((point) => {
      const x = (point.index / Math.max(1, temperature.length - 1)) * width;
      const y = height - ((point.value - minimum) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="border-base-300 mt-3 rounded-xl border p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-base-content/60 text-xs tabular-nums">
          {Math.round(minimum)}° / {Math.round(maximum)}°
        </p>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="text-primary h-16 w-full"
        role="img"
        aria-label={temperatureLabel}
        preserveAspectRatio="none">
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div
        className="mt-2 flex h-8 items-end gap-[2px]"
        aria-label={precipitationLabel}>
        {precipitation.slice(0, 24).map((value, index) => (
          <span
            key={index}
            className="bg-primary/55 min-w-1 flex-1 rounded-sm"
            style={{ height: `${Math.max(4, value ?? 0)}%` }}
            title={`${index}:00 · ${value ?? 0}%`}
          />
        ))}
      </div>
      <div className="text-base-content/50 mt-2 flex justify-between text-xs">
        <span>{temperatureLabel}</span>
        <span>{precipitationLabel}</span>
      </div>
    </div>
  );
};

type WeatherPanelProps = {
  location: LocationSetting;
  locale: string;
  sunTimes: SunTimes;
  weather: WeatherSnapshot | null;
  status: WeatherStatus;
  isOnline: boolean;
  onLocationChange: (location: LocationSetting) => void;
  onUseCurrentLocation: () => void;
  onRefresh: () => void;
  messages: Messages;
};

const WeatherPanel: FC<WeatherPanelProps> = ({
  location,
  locale,
  sunTimes,
  weather,
  status,
  isOnline,
  onLocationChange,
  onUseCurrentLocation,
  onRefresh,
  messages,
}) => {
  const [latText, setLatText] = useState(String(location.lat));
  const [lngText, setLngText] = useState(String(location.lng));
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const lat = Number(latText);
    const lng = Number(lngText);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      setError(messages.invalidCoordinates);
      return;
    }
    setError(null);
    onLocationChange({
      lat: roundCoordinate(lat),
      lng: roundCoordinate(lng),
      label: 'Custom coordinates',
    });
  };

  return (
    <section>
      <div className="grid gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">{messages.weather}</h2>
            <p className="text-base-content/60 mt-1 text-sm">
              {location.label} · {location.lat.toFixed(4)},{' '}
              {location.lng.toFixed(4)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onUseCurrentLocation}>
              <PiCrosshair className="h-4 w-4" />
              {messages.locate}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onRefresh}
              disabled={!isOnline || status === 'loading'}>
              <PiArrowClockwise className="h-4 w-4" />
              {messages.refresh}
            </button>
          </div>
        </div>

        {!isOnline ? (
          <div className="alert alert-warning text-sm">
            <span>{messages.offlineWeather}</span>
          </div>
        ) : null}

        {status === 'loading' ? (
          <div className="grid grid-cols-3 gap-3">
            <div className="skeleton h-24 rounded-xl" />
            <div className="skeleton h-24 rounded-xl" />
            <div className="skeleton h-24 rounded-xl" />
          </div>
        ) : weather ? (
          <div>
            {status === 'cached' ? (
              <div className="badge badge-warning mb-3">
                {messages.cachedSnapshot}
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="bg-base-200 rounded-xl p-4">
                <PiThermometer className="text-primary mb-2 h-5 w-5" />
                <p className="text-3xl font-bold tabular-nums">
                  {Math.round(weather.temperature)}°
                </p>
                <p className="text-base-content/60 text-xs">
                  {messages.feels} {Math.round(weather.apparentTemperature)}°
                </p>
              </div>
              <div className="bg-base-200 rounded-xl p-4">
                <p className="text-base-content/50 text-xs font-semibold uppercase">
                  {messages.today}
                </p>
                <p className="mt-2 text-xl font-bold tabular-nums">
                  {Math.round(weather.low)}° / {Math.round(weather.high)}°
                </p>
                <p className="text-base-content/60 text-xs">
                  {weatherLabel(weather.weatherCode, messages)}
                </p>
              </div>
              <div className="bg-base-200 rounded-xl p-4">
                <PiWind className="text-primary mb-2 h-5 w-5" />
                <p className="text-xl font-bold tabular-nums">
                  {Math.round(weather.windSpeed)} km/h
                </p>
                <p className="text-base-content/60 text-xs">
                  {messages.humidity} {Math.round(weather.humidity)}%
                </p>
              </div>
              <div className="bg-base-200 rounded-xl p-4">
                <PiDrop className="text-primary mb-2 h-5 w-5" />
                <p className="text-xl font-bold tabular-nums">
                  {typeof weather.precipitationProbability === 'number'
                    ? `${Math.round(weather.precipitationProbability)}%`
                    : messages.none}
                </p>
                <p className="text-base-content/60 text-xs">
                  {messages.precipitation}
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="border-base-300 rounded-xl border px-4 py-3">
                <p className="text-base-content/50 text-xs font-semibold uppercase">
                  {messages.uvIndex}
                </p>
                <p className="mt-1 text-lg font-bold tabular-nums">
                  {typeof weather.uvIndexMax === 'number'
                    ? weather.uvIndexMax.toFixed(1)
                    : messages.none}
                </p>
              </div>
              <div className="border-base-300 rounded-xl border px-4 py-3">
                <p className="text-base-content/50 text-xs font-semibold uppercase">
                  {messages.airQuality}
                </p>
                <p className="mt-1 text-sm font-semibold tabular-nums">
                  {typeof weather.usAqi === 'number'
                    ? `${messages.usAqi} ${Math.round(weather.usAqi)}`
                    : messages.none}
                  {typeof weather.pm25 === 'number'
                    ? ` · ${messages.pm25} ${weather.pm25.toFixed(1)}`
                    : ''}
                </p>
              </div>
            </div>
            <div className="border-base-300 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3">
              <div className="flex items-center gap-2">
                <PiSunHorizon className="text-primary h-5 w-5" />
                <span className="text-sm font-semibold">
                  {messages.daylight}
                </span>
              </div>
              <p className="text-sm tabular-nums">
                {sunTimes.sunrise
                  ? formatShortTime(sunTimes.sunrise, locale, sunTimes.timeZone)
                  : messages.none}
                {' · '}
                {sunTimes.sunset
                  ? formatShortTime(sunTimes.sunset, locale, sunTimes.timeZone)
                  : messages.none}
              </p>
            </div>
            <HourlySparkline
              temperature={weather.hourlyTemperature ?? []}
              precipitation={weather.hourlyPrecipitationProbability ?? []}
              temperatureLabel={messages.temperature}
              precipitationLabel={messages.precipitation}
              title={messages.hourlyForecast}
            />
          </div>
        ) : (
          <div className="border-base-300 text-base-content/60 rounded-xl border border-dashed p-5 text-sm">
            {isOnline ? messages.weatherUnavailable : messages.noCachedWeather}
          </div>
        )}

        <form
          onSubmit={submit}
          className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="form-control">
            <span className="label-text mb-1">{messages.latitude}</span>
            <input
              className="input input-bordered w-full"
              inputMode="decimal"
              value={latText}
              onChange={(event) => setLatText(event.target.value)}
              aria-label={messages.latitude}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">{messages.longitude}</span>
            <input
              className="input input-bordered w-full"
              inputMode="decimal"
              value={lngText}
              onChange={(event) => setLngText(event.target.value)}
              aria-label={messages.longitude}
            />
          </label>
          <button type="submit" className="btn btn-neutral self-end">
            {messages.setLocation}
          </button>
        </form>
        {error ? <p className="text-error text-sm">{error}</p> : null}
      </div>
    </section>
  );
};

export default WeatherPanel;
