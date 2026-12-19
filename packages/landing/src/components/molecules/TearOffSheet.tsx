import type { FC } from 'react';
import { PiCaretLeft, PiCaretRight } from 'react-icons/pi';
import type { LunarInfo, Quote } from '@/lib/calendar';
import {
  formatMonthYear,
  formatWeekday,
  getLunarInfo,
  quoteForDate,
} from '@/lib/calendar';
import type { Messages } from '@/lib/i18n';
import { getMessages, zodiacMessage } from '@/lib/i18n';

type SheetSummary = {
  eventCount: number;
  firstEventTitle?: string;
  weatherSummary?: string;
  nextEventSummary?: string;
  tomorrowEventSummary?: string;
  dayMetricsSummary?: string;
};

export type SheetDisplayMode = 'sheet' | 'clock';

type SheetChrome = {
  timeLabel?: string;
  isOffline?: boolean;
  onDetails?: () => void;
  onPreviousDay?: () => void;
  onNextDay?: () => void;
  onToday?: () => void;
  isToday?: boolean;
  locale?: string;
  messages?: Messages;
  customQuotes?: Quote[];
  displayMode?: SheetDisplayMode;
  holidays?: string[];
  sheetFont?: 'classic' | 'sans' | 'serif' | 'handwriting';
  secondaryLocale?: string;
  clockCountdownSummary?: string;
  quoteCategories?: string[];
};

type SheetFaceProps = SheetSummary &
  SheetChrome & {
    date: Date;
    lunar: LunarInfo;
  };

const formatSecondaryLine = (date: Date, locale: string): string => {
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
};

const DetailRow: FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-neutral-300/70 py-[1.6%] last:border-b-0">
    <dt className="shrink-0 text-[clamp(0.62rem,1.7vmin,0.78rem)] font-semibold tracking-[0.12em] text-neutral-500 uppercase">
      {label}
    </dt>
    <dd className="truncate text-right text-[clamp(0.7rem,1.95vmin,0.9rem)] font-medium text-neutral-800">
      {value}
    </dd>
  </div>
);

const SheetFace: FC<SheetFaceProps> = ({
  date,
  lunar,
  eventCount,
  firstEventTitle,
  weatherSummary,
  nextEventSummary,
  tomorrowEventSummary,
  dayMetricsSummary,
  timeLabel,
  isOffline,
  onDetails,
  onPreviousDay,
  onNextDay,
  onToday,
  isToday = true,
  locale = 'en',
  messages = getMessages('en'),
  customQuotes = [],
  displayMode = 'sheet',
  holidays = [],
  sheetFont = 'classic',
  secondaryLocale = 'none',
  clockCountdownSummary,
  quoteCategories = [],
}) => {
  const occasion =
    [lunar.festival, ...holidays].filter(Boolean).join(' · ') ||
    lunar.solarTerm;
  const quote = quoteForDate(date, customQuotes, quoteCategories);
  const hasChrome = Boolean(timeLabel || onDetails);

  return (
    <div
      className={`sheet-face-content relative flex h-full flex-col overflow-hidden bg-white/92 text-neutral-950 ${
        sheetFont === 'classic' ? '' : `sheet-font-${sheetFont}`
      }`}>
      <div className="calendar-accent-surface relative z-10 flex h-[8.5%] shrink-0 items-center justify-center">
        {hasChrome ? (
          <div className="calendar-content-size mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-[4%]">
            <div className="min-w-0 justify-self-start leading-none">
              <p className="truncate text-[clamp(0.58rem,1.7vmin,0.78rem)] font-medium tabular-nums">
                {timeLabel}
              </p>
              {isOffline ? (
                <p className="mt-1 text-[clamp(0.48rem,1.25vmin,0.62rem)] font-semibold tracking-[0.14em] text-amber-300 uppercase">
                  {messages.offline}
                </p>
              ) : null}
            </div>
            <p className="text-center text-[clamp(0.68rem,2vmin,0.92rem)] font-bold tracking-[0.22em] uppercase">
              {formatWeekday(date, locale)}
            </p>
            <div className="flex items-center justify-end gap-1.5">
              {onDetails ? (
                <button
                  type="button"
                  className="btn btn-xs h-6 min-h-6 border-white/30 bg-white px-3 text-neutral-950 hover:bg-neutral-200"
                  onClick={onDetails}>
                  {messages.details}
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="text-[clamp(0.68rem,2vmin,0.92rem)] font-bold tracking-[0.3em] uppercase">
            {formatWeekday(date, locale)}
          </p>
        )}
      </div>
      <div className="border-b border-dashed border-neutral-400/70" />

      <div className="calendar-content-size mx-auto flex min-h-0 flex-1 flex-col px-[8%] pt-[4%] pb-[5%]">
        <div className="sheet-main flex min-h-0 flex-1 flex-col items-center justify-center text-center">
          <div className="sheet-cluster">
            {displayMode === 'clock' ? (
              <>
                <p className="font-serif text-[clamp(3.2rem,17vmin,6.4rem)] leading-none font-bold tracking-tighter text-neutral-950 tabular-nums">
                  {timeLabel ?? ''}
                </p>
                <p className="mt-2 text-[clamp(0.78rem,2.3vmin,1rem)] font-medium tracking-[0.2em] text-neutral-500 uppercase">
                  {formatMonthYear(date, locale)} · {date.getDate()}
                </p>
                {clockCountdownSummary ? (
                  <p className="mt-2 text-[clamp(0.66rem,1.9vmin,0.86rem)] font-medium text-neutral-500">
                    {clockCountdownSummary}
                  </p>
                ) : null}
              </>
            ) : (
              <>
                <p className="text-[clamp(0.78rem,2.3vmin,1rem)] font-medium tracking-[0.2em] text-neutral-500 uppercase">
                  {formatMonthYear(date, locale)}
                </p>
                <p className="sheet-handwritten font-serif text-[clamp(4.6rem,25vmin,8.8rem)] leading-[0.9] font-bold tracking-tighter text-neutral-950 tabular-nums">
                  {date.getDate()}
                </p>
              </>
            )}
          </div>
          <div className="sheet-cluster sheet-cluster-side mt-2 text-center">
            <p className="text-[clamp(0.74rem,2.1vmin,0.95rem)] font-bold text-neutral-950">
              {lunar.isLeapMonth ? messages.leapLunar : messages.lunar}{' '}
              {lunar.day}/{lunar.month} ·{' '}
              {zodiacMessage(messages, lunar.zodiac)}
            </p>
            <p className="mt-1 text-[clamp(0.62rem,1.7vmin,0.78rem)] text-neutral-500">
              {lunar.dayLabel} · {lunar.monthLabel} · {lunar.yearGanZhi}
            </p>
            {secondaryLocale !== 'none' && secondaryLocale !== locale ? (
              <p className="mt-1 text-[clamp(0.6rem,1.6vmin,0.76rem)] text-neutral-400 italic">
                {formatSecondaryLine(date, secondaryLocale)}
              </p>
            ) : null}
            <figure className="mt-[5%] max-w-full">
              <blockquote className="sheet-handwritten line-clamp-3 text-[clamp(0.76rem,2.15vmin,1rem)] leading-snug font-medium text-balance text-neutral-700">
                “{quote.quote}”
              </blockquote>
              <figcaption className="mt-2 text-[clamp(0.58rem,1.55vmin,0.72rem)] font-semibold tracking-[0.12em] text-neutral-500 uppercase">
                {quote.author}
              </figcaption>
            </figure>
          </div>
        </div>

        <dl className="mt-2 border-t border-neutral-300/80">
          <DetailRow
            label={messages.festival}
            value={occasion ?? messages.noFestivalOrSolarTerm}
          />
          <DetailRow
            label={messages.weather}
            value={weatherSummary ?? messages.connectForLiveWeather}
          />
          <DetailRow
            label={messages.events}
            value={
              eventCount > 0
                ? `${eventCount} · ${firstEventTitle}`
                : (tomorrowEventSummary ??
                  nextEventSummary ??
                  messages.noEventsToday)
            }
          />
          <DetailRow
            label={messages.dayMetrics}
            value={dayMetricsSummary ?? messages.none}
          />
        </dl>
        {onPreviousDay && onNextDay ? (
          <div className="grid grid-cols-3 items-center pt-[2.5%]">
            <button
              type="button"
              className="btn calendar-accent-button btn-circle btn-sm justify-self-start"
              aria-label={messages.previousDay}
              title={messages.previousDay}
              onClick={onPreviousDay}>
              <PiCaretLeft className="h-4 w-4" />
            </button>
            {!isToday && onToday ? (
              <button
                type="button"
                className="btn calendar-accent-button btn-sm justify-self-center px-4"
                onClick={onToday}>
                {messages.today}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              className="btn calendar-accent-button btn-circle btn-sm justify-self-end"
              aria-label={messages.nextDay}
              title={messages.nextDay}
              onClick={onNextDay}>
              <PiCaretRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

const TearOffSheet: FC<
  SheetFaceProps & {
    tearFrom: Date | null;
    className?: string;
    tearStyle?: 'tear' | 'fade' | 'slide';
  }
> = ({
  tearFrom,
  className = 'h-full w-full',
  tearStyle = 'tear',
  ...current
}) => (
  <div className={`relative ${className}`}>
    <div className="absolute inset-0">
      <SheetFace {...current} />
    </div>
    {tearFrom ? (
      <div
        className={`pointer-events-none absolute inset-0 z-20 ${
          tearStyle === 'fade'
            ? 'tear-fade-animation'
            : tearStyle === 'slide'
              ? 'tear-slide-animation'
              : 'tear-off-animation'
        }`}>
        <SheetFace
          {...current}
          date={tearFrom}
          lunar={getLunarInfo(tearFrom)}
        />
        <div className="pointer-events-none absolute inset-x-0 top-[8.5%] border-t border-dashed border-black/25" />
      </div>
    ) : null}
  </div>
);

export default TearOffSheet;
