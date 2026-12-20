import type { FC } from 'react';
import { dateKey } from '@open-tear-off-calendar/calendar';
import type { Locale, Messages } from '@open-tear-off-calendar/calendar';

type MiniMonthCalendarProps = {
  date: Date;
  today: Date;
  locale: Locale;
  messages: Messages;
  onSelectDate: (date: Date) => void;
};

const MiniMonthCalendar: FC<MiniMonthCalendarProps> = ({
  date,
  today,
  locale,
  messages,
  onSelectDate,
}) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weekInfo = (
    new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
    }
  ).getWeekInfo?.();
  const localeFirstDay = weekInfo?.firstDay ?? 1;
  const jsFirstDay = localeFirstDay === 7 ? 0 : localeFirstDay;
  const leadingBlanks = (first.getDay() - jsFirstDay + 7) % 7;
  const weekdayFormatter = new Intl.DateTimeFormat(locale, {
    weekday: 'narrow',
  });
  const mondayBasedOffset = (localeFirstDay - 1) % 7;
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    weekdayFormatter.format(
      new Date(2024, 0, 1 + ((mondayBasedOffset + index) % 7))
    )
  );
  const cells: Array<number | null> = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const selectedKey = dateKey(date);
  const todayKey = dateKey(today);

  return (
    <div className="border-base-300 mt-4 border p-4">
      <h3 className="text-sm font-semibold">{messages.miniMonth}</h3>
      <div className="text-base-content/50 mt-3 grid grid-cols-7 gap-1 text-center text-[0.65rem] font-semibold uppercase">
        {weekdays.map((weekday, index) => (
          <span key={`${weekday}-${index}`}>{weekday}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, index) => {
          if (day === null) return <span key={`blank-${index}`} />;
          const cellDate = new Date(year, month, day);
          const key = dateKey(cellDate);
          const selected = key === selectedKey;
          const isToday = key === todayKey;
          return (
            <button
              key={key}
              type="button"
              className={`btn btn-xs h-8 min-h-8 w-full px-0 tabular-nums ${
                selected ? 'btn-primary' : isToday ? 'btn-outline' : 'btn-ghost'
              }`}
              aria-label={key}
              aria-current={selected ? 'date' : undefined}
              onClick={() => onSelectDate(cellDate)}>
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MiniMonthCalendar;
