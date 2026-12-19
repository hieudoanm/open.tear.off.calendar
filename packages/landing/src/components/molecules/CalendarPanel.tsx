import type { FC } from 'react';
import ZodiacMark from '@/components/molecules/ZodiacMark';
import type { LunarInfo } from '@/lib/calendar';
import { formatDateLong, quoteForDate } from '@/lib/calendar';
import type { Locale, Messages } from '@/lib/i18n';
import { LOCALES, zodiacMessage } from '@/lib/i18n';

const CalendarRow: FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div className="border-base-300 flex items-baseline justify-between gap-4 border-b py-2.5 last:border-b-0">
    <dt className="text-base-content/50 shrink-0 text-xs font-semibold tracking-[0.12em] uppercase">
      {label}
    </dt>
    <dd className="text-right text-sm font-medium">{value}</dd>
  </div>
);

type CalendarPanelProps = {
  date: Date;
  lunar: LunarInfo;
  locale: Locale;
  messages: Messages;
  onLocaleChange: (locale: Locale) => void;
};

const CalendarPanel: FC<CalendarPanelProps> = ({
  date,
  lunar,
  locale,
  messages,
  onLocaleChange,
}) => {
  const quote = quoteForDate(date);
  const zodiac = zodiacMessage(messages, lunar.zodiac);

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">{messages.calendar}</h2>
          <p className="text-base-content/60 mt-1 text-sm">
            {messages.solarLunarContext}
          </p>
        </div>
        <label className="form-control min-w-40">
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
      </div>
      <figure className="border-base-300 mt-4 border p-4">
        <blockquote className="text-sm leading-relaxed font-medium text-balance">
          “{quote.quote}”
        </blockquote>
        <figcaption className="text-base-content/50 mt-2 text-xs font-semibold tracking-[0.12em] uppercase">
          {quote.author}
        </figcaption>
      </figure>
      <div className="border-base-300 mt-4 flex items-center gap-4 border p-4">
        <ZodiacMark zodiac={lunar.zodiac} className="h-16 w-16" />
        <div>
          <p className="text-base-content/50 text-xs font-semibold tracking-[0.12em] uppercase">
            {messages.zodiacYear}
          </p>
          <p className="mt-1 text-xl font-bold">{zodiac}</p>
        </div>
      </div>
      <dl className="border-base-300 mt-4 border-t">
        <CalendarRow
          label={messages.solarDate}
          value={formatDateLong(date, locale)}
        />
        <CalendarRow
          label={messages.lunarDate}
          value={`${lunar.isLeapMonth ? messages.leapLunar : messages.lunar} ${lunar.day}/${lunar.month}`}
        />
        <CalendarRow label={messages.ganZhi} value={lunar.yearGanZhi} />
        <CalendarRow
          label={messages.lunarLabels}
          value={`${lunar.dayLabel} · ${lunar.monthLabel}`}
        />
        <CalendarRow
          label={messages.festival}
          value={lunar.festival ?? messages.none}
        />
        <CalendarRow
          label={messages.solarTerm}
          value={lunar.solarTerm ?? messages.none}
        />
      </dl>
    </section>
  );
};

export default CalendarPanel;
