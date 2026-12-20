import type { FC } from 'react';
import { PiCaretLeft, PiCaretRight } from 'react-icons/pi';
import type { CalendarEvent } from '@open-tear-off-calendar/calendar';
import {
  dateKey,
  eventOccursOn,
  getLunarInfo,
} from '@open-tear-off-calendar/calendar';
import type { Locale, Messages } from '@open-tear-off-calendar/calendar';

type WeekStripProps = {
  date: Date;
  today: Date;
  events: CalendarEvent[];
  locale: Locale;
  messages: Messages;
  timeLabel?: string;
  isOffline?: boolean;
  onSelectDate: (date: Date) => void;
  onPreviousDay?: () => void;
  onNextDay?: () => void;
  onToday?: () => void;
  onDetails?: () => void;
  isToday?: boolean;
};

const weekDatesFor = (date: Date, locale: Locale): Date[] => {
  const weekInfo = (
    new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
    }
  ).getWeekInfo?.();
  const localeFirstDay = weekInfo?.firstDay ?? 1;
  const jsFirstDay = localeFirstDay === 7 ? 0 : localeFirstDay;
  const offset = (date.getDay() - jsFirstDay + 7) % 7;
  const start = new Date(date);
  start.setDate(date.getDate() - offset);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
};

const WeekStrip: FC<WeekStripProps> = ({
  date,
  today,
  events,
  locale,
  messages,
  timeLabel,
  isOffline,
  onSelectDate,
  onPreviousDay,
  onNextDay,
  onToday,
  onDetails,
  isToday = true,
}) => {
  const days = weekDatesFor(date, locale);
  const todayKey = dateKey(today);
  const selectedKey = dateKey(date);
  const weekdayFormatter = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
  });
  const monthFormatter = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-white/92 text-neutral-950">
      <div className="calendar-accent-surface relative z-10 flex h-[8.5%] shrink-0 items-center justify-center">
        <div className="calendar-content-size mx-auto grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2 px-[4%]">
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
            {monthFormatter.format(date)}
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
      </div>
      <div className="border-b border-dashed border-neutral-400/70" />

      <div className="flex min-h-0 flex-1 items-stretch">
        {days.map((day) => {
          const key = dateKey(day);
          const lunar = getLunarInfo(day);
          const dayEvents = events.filter((event) => eventOccursOn(event, key));
          const isSelected = key === selectedKey;
          const isTodayCell = key === todayKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDate(day)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-[2%] border-r border-neutral-300/60 px-1 text-center transition-colors last:border-r-0 ${
                isSelected
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-800 hover:bg-neutral-100'
              }`}
              aria-label={key}
              aria-pressed={isSelected}>
              <span
                className={`text-[clamp(0.6rem,1.8vmin,0.8rem)] font-semibold tracking-[0.14em] uppercase ${
                  isSelected ? 'text-white/70' : 'text-neutral-400'
                }`}>
                {weekdayFormatter.format(day)}
              </span>
              <span
                className={`font-serif text-[clamp(2rem,9vmin,4.4rem)] leading-none font-bold tabular-nums ${
                  isTodayCell && !isSelected
                    ? 'text-red-600'
                    : isSelected
                      ? 'text-white'
                      : 'text-neutral-950'
                }`}>
                {day.getDate()}
              </span>
              <span
                className={`text-[clamp(0.52rem,1.4vmin,0.68rem)] ${
                  isSelected ? 'text-white/60' : 'text-neutral-400'
                }`}>
                {messages.lunar} {lunar.day}/{lunar.month}
              </span>
              {dayEvents.length > 0 ? (
                <span className="flex items-center gap-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <span
                      key={event.id}
                      className={`inline-block h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-white' : 'bg-neutral-950'
                      }`}
                    />
                  ))}
                </span>
              ) : null}
              {isTodayCell ? (
                <span
                  className={`text-[clamp(0.5rem,1.3vmin,0.64rem)] font-bold tracking-[0.12em] uppercase ${
                    isSelected ? 'text-white/80' : 'text-red-600'
                  }`}>
                  {messages.today}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {onPreviousDay && onNextDay ? (
        <div className="calendar-content-size mx-auto grid w-full grid-cols-3 items-center px-[8%] py-[2%]">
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
  );
};

export default WeekStrip;
