import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  PiBatteryCharging,
  PiBatteryHigh,
  PiPrinter,
  PiTrash,
  PiUploadSimple,
} from 'react-icons/pi';
import { addPhoto, clearPhotos, photoCount } from '@/lib/photo-store';
import type { AccentScheme } from '@/lib/accent';
import type { Locale, Messages } from '@/lib/i18n';
import { LOCALES } from '@/lib/i18n';
import type { CalendarPreferences } from '@/lib/preferences';
import { HOLIDAY_REGIONS } from '@/data/public-holidays';
import type { BatteryState } from '@/lib/use-battery';

export type CountdownOption = {
  value: string;
  label: string;
};

type SettingsPanelProps = {
  onPhotosChanged?: () => void;
  onExportBackup?: () => void;
  onImportBackup?: (file: File) => void;
  accentScheme: AccentScheme;
  battery: BatteryState | null;
  countdownOptions: CountdownOption[];
  locale: Locale;
  messages: Messages;
  preferences: CalendarPreferences;
  onAccentSchemeChange: (scheme: AccentScheme) => void;
  onLocaleChange: (locale: Locale) => void;
  onPreferencesChange: (patch: Partial<CalendarPreferences>) => void;
};

const ToggleRow: FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label className="border-base-300 flex items-center justify-between gap-4 rounded-xl border px-4 py-3">
    <span className="text-sm font-medium">{label}</span>
    <input
      type="checkbox"
      className="toggle toggle-sm"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      aria-label={label}
    />
  </label>
);

const SlideshowSettings: FC<{
  enabled: boolean;
  messages: Messages;
  onToggle: (checked: boolean) => void;
  onPhotosChanged?: () => void;
}> = ({ enabled, messages, onToggle, onPhotosChanged }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [count, setCount] = useState(0);

  const refreshCount = () => {
    photoCount()
      .then(setCount)
      .catch(() => setCount(0));
  };

  useEffect(refreshCount, []);

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (file.type.startsWith('image/')) {
        try {
          await addPhoto(file);
        } catch {}
      }
    }
    refreshCount();
    onPhotosChanged?.();
    if (fileInput.current) fileInput.current.value = '';
  };

  const clear = async () => {
    try {
      await clearPhotos();
    } catch {}
    refreshCount();
    onPhotosChanged?.();
  };

  return (
    <div className="border-base-300 mt-4 rounded-xl border p-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-sm font-semibold">{messages.photoSlideshow}</h3>
        <input
          type="checkbox"
          className="toggle toggle-sm"
          checked={enabled}
          onChange={(event) => onToggle(event.target.checked)}
          aria-label={messages.photoSlideshow}
        />
      </div>
      <p className="text-base-content/50 mt-1 text-xs">
        {messages.slideshowHint}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => fileInput.current?.click()}>
          <PiUploadSimple className="h-4 w-4" />
          {messages.addPhotos}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={clear}
          disabled={count === 0}>
          <PiTrash className="h-4 w-4" />
          {messages.clearPhotos}
        </button>
        <span className="text-base-content/60 text-xs tabular-nums">
          {messages.photosStored.replace('{count}', String(count))}
        </span>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => void addFiles(event.target.files)}
      />
    </div>
  );
};

const BackupSettings: FC<{
  messages: Messages;
  onExport?: () => void;
  onImport?: (file: File) => void;
}> = ({ messages, onExport, onImport }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <div className="border-base-300 mt-4 rounded-xl border p-4">
      <h3 className="text-sm font-semibold">{messages.dataBackup}</h3>
      <p className="text-base-content/50 mt-1 text-xs">{messages.backupHint}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onExport}>
          <PiUploadSimple className="h-4 w-4" />
          {messages.exportBackup}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => fileInput.current?.click()}>
          <PiUploadSimple className="h-4 w-4 rotate-180" />
          {messages.importBackup}
        </button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onImport?.(file);
          if (fileInput.current) fileInput.current.value = '';
        }}
      />
    </div>
  );
};

const SettingsPanel: FC<SettingsPanelProps> = ({
  accentScheme,
  battery,
  countdownOptions,
  locale,
  messages,
  preferences,
  onAccentSchemeChange,
  onLocaleChange,
  onPreferencesChange,
  onPhotosChanged,
  onExportBackup,
  onImportBackup,
}) => (
  <section>
    <h2 className="text-lg font-bold">{messages.settings}</h2>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="form-control">
        <span className="label-text mb-1 text-xs font-semibold">
          {messages.language}
        </span>
        <select
          className="select select-bordered select-sm w-full"
          value={locale}
          onChange={(event) => onLocaleChange(event.target.value as Locale)}
          aria-label={messages.language}>
          {LOCALES.map((language) => (
            <option key={language.code} value={language.code}>
              {language.label}
            </option>
          ))}
        </select>
      </label>
      <label className="form-control">
        <span className="label-text mb-1 text-xs font-semibold">
          {messages.colorScheme}
        </span>
        <select
          className="select select-bordered select-sm w-full"
          value={accentScheme}
          onChange={(event) =>
            onAccentSchemeChange(event.target.value as AccentScheme)
          }
          aria-label={messages.colorScheme}>
          <option value="mono">{messages.schemeMono}</option>
          <option value="red">{messages.schemeRed}</option>
          <option value="blue">{messages.schemeBlue}</option>
          <option value="green">{messages.schemeGreen}</option>
        </select>
      </label>
    </div>

    <label className="form-control mt-4">
      <span className="label-text mb-1 text-xs font-semibold">
        {messages.region}
      </span>
      <select
        className="select select-bordered select-sm w-full"
        value={preferences.region}
        onChange={(event) =>
          onPreferencesChange({ region: event.target.value })
        }
        aria-label={messages.region}>
        <option value="none">{messages.regionNone}</option>
        {HOLIDAY_REGIONS.map((region) => (
          <option key={region.code} value={region.code}>
            {region.label}
          </option>
        ))}
      </select>
    </label>

    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="form-control">
        <span className="label-text mb-1 text-xs font-semibold">
          {messages.displayMode}
        </span>
        <select
          className="select select-bordered select-sm w-full"
          value={preferences.displayMode}
          onChange={(event) =>
            onPreferencesChange({
              displayMode: event.target.value as 'sheet' | 'clock',
            })
          }
          aria-label={messages.displayMode}>
          <option value="sheet">{messages.modeSheet}</option>
          <option value="clock">{messages.modeClock}</option>
        </select>
      </label>
      <label className="form-control">
        <span className="label-text mb-1 text-xs font-semibold">
          {messages.textSize}
        </span>
        <select
          className="select select-bordered select-sm w-full"
          value={preferences.textScale}
          onChange={(event) =>
            onPreferencesChange({
              textScale: event.target.value as 'normal' | 'large' | 'largest',
            })
          }
          aria-label={messages.textSize}>
          <option value="normal">{messages.textSizeNormal}</option>
          <option value="large">{messages.textSizeLarge}</option>
          <option value="largest">{messages.textSizeLargest}</option>
        </select>
      </label>
    </div>

    <label className="form-control mt-4">
      <span className="label-text mb-1 text-xs font-semibold">
        {messages.featuredCountdown}
      </span>
      <select
        className="select select-bordered select-sm w-full"
        value={preferences.featuredCountdown}
        onChange={(event) =>
          onPreferencesChange({ featuredCountdown: event.target.value })
        }
        aria-label={messages.selectCountdown}>
        {countdownOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>

    <label className="form-control mt-4">
      <span className="label-text mb-1 text-xs font-semibold">
        {messages.pinnedCountdowns}
      </span>
      <select
        className="select select-bordered select-sm h-24 w-full"
        multiple
        value={preferences.pinnedCountdowns}
        onChange={(event) =>
          onPreferencesChange({
            pinnedCountdowns: [...event.target.selectedOptions].map(
              (option) => option.value
            ),
          })
        }
        aria-label={messages.pinnedCountdowns}>
        {countdownOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="text-base-content/50 mt-1 text-xs">
        {messages.pinnedCountdownsHint}
      </span>
    </label>

    <div className="mt-4 grid gap-2">
      <ToggleRow
        label={messages.showLunarFestivals}
        checked={preferences.showLunarFestivals}
        onChange={(checked) =>
          onPreferencesChange({ showLunarFestivals: checked })
        }
      />
      <ToggleRow
        label={messages.showReligiousObservances}
        checked={preferences.showReligiousObservances}
        onChange={(checked) =>
          onPreferencesChange({ showReligiousObservances: checked })
        }
      />
      <ToggleRow
        label={messages.showAuspiciousHours}
        checked={preferences.showAuspiciousHours}
        onChange={(checked) =>
          onPreferencesChange({ showAuspiciousHours: checked })
        }
      />
    </div>

    <div className="border-base-300 mt-4 rounded-xl border p-4">
      <h3 className="text-sm font-semibold">{messages.deviceDisplay}</h3>
      <div className="mt-3 grid gap-2">
        <ToggleRow
          label={messages.keepScreenOn}
          checked={preferences.keepScreenOn}
          onChange={(checked) => onPreferencesChange({ keepScreenOn: checked })}
        />
        <p className="text-base-content/50 text-xs">
          {messages.keepScreenOnHint}
        </p>
        <ToggleRow
          label={messages.nightDimming}
          checked={preferences.nightDimmingEnabled}
          onChange={(checked) =>
            onPreferencesChange({ nightDimmingEnabled: checked })
          }
        />
        <label className="form-control">
          <span className="label-text mb-1 text-xs">
            {messages.dimmingMode}
          </span>
          <select
            className="select select-bordered select-sm w-full"
            value={preferences.nightDimmingMode}
            onChange={(event) =>
              onPreferencesChange({
                nightDimmingMode: event.target.value as 'schedule' | 'sunset',
              })
            }
            aria-label={messages.dimmingMode}>
            <option value="schedule">{messages.dimmingFixed}</option>
            <option value="sunset">{messages.dimmingSunset}</option>
          </select>
        </label>
        {preferences.nightDimmingMode === 'schedule' ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="form-control">
              <span className="label-text mb-1 text-xs">
                {messages.nightDimmingStart}
              </span>
              <input
                type="time"
                className="input input-bordered input-sm w-full"
                value={preferences.nightDimmingStart}
                onChange={(event) =>
                  onPreferencesChange({ nightDimmingStart: event.target.value })
                }
                aria-label={messages.nightDimmingStart}
              />
            </label>
            <label className="form-control">
              <span className="label-text mb-1 text-xs">
                {messages.nightDimmingEnd}
              </span>
              <input
                type="time"
                className="input input-bordered input-sm w-full"
                value={preferences.nightDimmingEnd}
                onChange={(event) =>
                  onPreferencesChange({ nightDimmingEnd: event.target.value })
                }
                aria-label={messages.nightDimmingEnd}
              />
            </label>
          </div>
        ) : null}
        <ToggleRow
          label={messages.burnInProtection}
          checked={preferences.burnInProtection}
          onChange={(checked) =>
            onPreferencesChange({ burnInProtection: checked })
          }
        />
        <ToggleRow
          label={messages.tearSound}
          checked={preferences.tearSound}
          onChange={(checked) => onPreferencesChange({ tearSound: checked })}
        />
        <ToggleRow
          label={messages.hourlyChime}
          checked={preferences.hourlyChime}
          onChange={(checked) => onPreferencesChange({ hourlyChime: checked })}
        />
        <ToggleRow
          label={messages.eventNotifications}
          checked={preferences.notificationsEnabled}
          onChange={(checked) =>
            onPreferencesChange({ notificationsEnabled: checked })
          }
        />
        <p className="text-base-content/50 text-xs">
          {messages.notificationsUnsupported}
        </p>
      </div>
    </div>

    <SlideshowSettings
      enabled={preferences.slideshowEnabled}
      messages={messages}
      onToggle={(checked) => onPreferencesChange({ slideshowEnabled: checked })}
      onPhotosChanged={onPhotosChanged}
    />

    <label className="form-control mt-4 block">
      <span className="label-text mb-1 text-xs font-semibold">
        {messages.customQuotes}
      </span>
      <textarea
        className="textarea textarea-bordered h-24 w-full text-sm"
        value={preferences.customQuotesText}
        onChange={(event) =>
          onPreferencesChange({ customQuotesText: event.target.value })
        }
        aria-label={messages.customQuotes}
      />
      <span className="text-base-content/50 mt-1 text-xs">
        {messages.customQuotesHint}
      </span>
    </label>

    <BackupSettings
      messages={messages}
      onExport={onExportBackup}
      onImport={onImportBackup}
    />

    <button
      type="button"
      className="btn btn-outline btn-sm mt-4"
      onClick={() => window.print()}>
      <PiPrinter className="h-4 w-4" />
      {messages.printSheet}
    </button>

    <div className="border-base-300 mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3">
      <div className="flex items-center gap-2">
        {battery?.charging ? (
          <PiBatteryCharging className="text-primary h-5 w-5" />
        ) : (
          <PiBatteryHigh className="text-primary h-5 w-5" />
        )}
        <span className="text-sm font-semibold">{messages.battery}</span>
      </div>
      <p className="text-sm tabular-nums">
        {battery
          ? `${Math.round(battery.level * 100)}% · ${
              battery.charging ? messages.charging : messages.notCharging
            }`
          : messages.batteryUnsupported}
      </p>
    </div>
  </section>
);

export default SettingsPanel;
