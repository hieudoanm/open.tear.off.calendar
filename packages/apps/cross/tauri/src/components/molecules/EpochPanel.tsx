'use client';

import type { FC } from 'react';
import { useMemo, useState } from 'react';
import type { Messages } from '@open.tear.off.calendar/calendar';
import type { EpochMode } from '@/lib/epoch';
import { DAY_MS, toEpoch, toUtcString } from '@/lib/epoch';

type EpochPanelProps = {
  messages: Messages;
};

const EpochPanel: FC<EpochPanelProps> = ({ messages }) => {
  const [mode, setMode] = useState<EpochMode>('toDate');
  const [epoch, setEpoch] = useState('');
  const [datetime, setDatetime] = useState('');

  const result = useMemo(() => {
    if (mode === 'toDate') {
      const raw = epoch.trim();
      const ms = Number(raw);
      if (raw === '' || Number.isNaN(ms)) return null;
      return {
        label: messages.humanDateUtc,
        value: toUtcString(ms) ?? messages.invalidTimestamp,
      };
    }
    const ms = toEpoch(datetime);
    return ms === null ? null : { label: messages.epochMs, value: String(ms) };
  }, [datetime, epoch, messages, mode]);

  const fillEpoch = (ms: number) => {
    setEpoch(String(ms));
    if (mode !== 'toDate') setMode('toDate');
  };

  const quickReferences = [
    { label: messages.now, value: () => Date.now() },
    { label: messages.oneDayMs, value: () => DAY_MS },
    { label: messages.yesterday, value: () => Date.now() - DAY_MS },
    { label: messages.unixEpochZero, value: () => 0 },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">{messages.epoch}</h2>
        <p className="text-base-content/60 mt-1 text-sm">
          {messages.epochDescription}
        </p>
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={messages.conversionDirection}>
        <button
          type="button"
          aria-pressed={mode === 'toDate'}
          className={`btn btn-sm ${mode === 'toDate' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setMode('toDate')}>
          {messages.epochToDate}
        </button>
        <button
          type="button"
          aria-pressed={mode === 'toEpoch'}
          className={`btn btn-sm ${mode === 'toEpoch' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setMode('toEpoch')}>
          {messages.dateToEpoch}
        </button>
      </div>

      {mode === 'toDate' ? (
        <div className="flex items-end gap-2">
          <label className="form-control flex-1">
            <span className="label-text mb-1 text-xs font-semibold">
              {messages.unixTimestampMs}
            </span>
            <input
              type="number"
              step="any"
              placeholder="1719705600000"
              autoComplete="off"
              className="input input-bordered input-sm w-full font-mono"
              value={epoch}
              onChange={(event) => setEpoch(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fillEpoch(Date.now())}>
            {messages.now}
          </button>
        </div>
      ) : (
        <label className="form-control block">
          <span className="label-text mb-1 text-xs font-semibold">
            {messages.dateTimeLocal}
          </span>
          <input
            type="datetime-local"
            className="input input-bordered input-sm w-full"
            value={datetime}
            onChange={(event) => setDatetime(event.target.value)}
          />
        </label>
      )}

      {result ? (
        <div className="bg-base-200 rounded-xl p-4">
          <p className="text-base-content/50 text-xs font-semibold uppercase">
            {result.label}
          </p>
          <p className="mt-1 font-mono text-lg font-semibold break-all tabular-nums">
            {result.value}
          </p>
        </div>
      ) : null}

      <div className="border-base-300 rounded-xl border p-4">
        <h3 className="text-sm font-semibold">{messages.quickReferences}</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {quickReferences.map((reference) => (
            <button
              key={reference.label}
              type="button"
              className="btn btn-outline btn-xs"
              onClick={() => fillEpoch(reference.value())}>
              {reference.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-base-content/50 text-xs">
        {messages.epochTimezoneHint}
      </p>
    </section>
  );
};

export default EpochPanel;
