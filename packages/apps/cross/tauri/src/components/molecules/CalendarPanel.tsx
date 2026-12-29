import type { FC, ReactNode } from 'react';
import MiniMonthCalendar from '@/components/molecules/MiniMonthCalendar';
import ZodiacMark from '@/components/molecules/ZodiacMark';
import type { MoonPhaseInfo, SunPosition, SunTimes } from '@/lib/astronomy';
import { azimuthDegrees } from '@/lib/astronomy';
import type { LunarInfo } from '@open-tear-off-calendar/calendar';
import {
  formatDateLong,
  formatShortTime,
  quoteForDate,
} from '@open-tear-off-calendar/calendar';
import type {
  EventCountdown,
  IsoWeekInfo,
  SolarTermCountdown,
  YearProgress,
  ZodiacYearCountdown,
} from '@/lib/date-metrics';
import { formatCountdown } from '@/lib/date-metrics';
import type { Locale, Messages } from '@open-tear-off-calendar/calendar';
import { onThisDayFor } from '@/data/on-this-day';
import { dailyWordFor } from '@/data/daily-words';
import { seasonalProduceFor } from '@/data/seasonal-produce';
import type { CalendarPreferences } from '@/lib/preferences';
import {
  moonPhaseMessage,
  zodiacMessage,
} from '@open-tear-off-calendar/calendar';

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

const CalendarGroup: FC<{
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}> = ({ title, defaultOpen = false, children }) => (
  <details
    className="collapse-arrow border-base-300 collapse mt-4 border"
    open={defaultOpen}>
    <summary className="collapse-title text-sm font-semibold">{title}</summary>
    <div className="collapse-content">{children}</div>
  </details>
);

const AlmanacHours: FC<{
  title: string;
  hours: LunarInfo['auspiciousHours'];
  emptyLabel: string;
}> = ({ title, hours, emptyLabel }) => (
  <div className="border-base-300 mt-3 border p-3">
    <h3 className="text-sm font-semibold">{title}</h3>
    {hours.length > 0 ? (
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {hours.map((hour) => (
          <li
            key={`${hour.ganZhi}-${hour.start}`}
            className="bg-base-200 rounded-lg px-3 py-2">
            <p className="text-xs font-semibold">{hour.zhi}</p>
            <p className="text-base-content/60 text-xs tabular-nums">
              {hour.start}–{hour.end}
            </p>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-base-content/60 mt-2 text-sm">{emptyLabel}</p>
    )}
  </div>
);

const SunCompass: FC<{
  position: SunPosition;
  azimuthLabel: string;
  altitudeLabel: string;
  belowLabel: string;
}> = ({ position, azimuthLabel, altitudeLabel, belowLabel }) => {
  const degrees = azimuthDegrees(position.azimuth);
  const altitude = position.altitude;
  return (
    <div className="border-base-300 mt-3 flex items-center gap-4 border p-3">
      <svg
        viewBox="0 0 80 80"
        className="text-base-content/70 h-20 w-20 shrink-0"
        role="img"
        aria-label={`${azimuthLabel} ${Math.round(degrees)}°`}>
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.4"
        />
        <text
          x="40"
          y="12"
          textAnchor="middle"
          fontSize="9"
          fill="currentColor">
          N
        </text>
        <text
          x="40"
          y="74"
          textAnchor="middle"
          fontSize="9"
          fill="currentColor">
          S
        </text>
        <text
          x="72"
          y="43"
          textAnchor="middle"
          fontSize="9"
          fill="currentColor">
          E
        </text>
        <text x="8" y="43" textAnchor="middle" fontSize="9" fill="currentColor">
          W
        </text>
        <g transform={`rotate(${degrees} 40 40)`}>
          <line
            x1="40"
            y1="40"
            x2="40"
            y2="14"
            stroke="currentColor"
            strokeWidth="2"
            opacity={position.aboveHorizon ? 1 : 0.35}
          />
          <circle
            cx="40"
            cy="14"
            r="5"
            fill="currentColor"
            opacity={position.aboveHorizon ? 1 : 0.35}
          />
        </g>
      </svg>
      <dl className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-4 py-1">
          <dt className="text-base-content/50 text-xs font-semibold tracking-[0.12em] uppercase">
            {azimuthLabel}
          </dt>
          <dd className="text-sm font-medium tabular-nums">
            {Math.round(degrees)}°
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-1">
          <dt className="text-base-content/50 text-xs font-semibold tracking-[0.12em] uppercase">
            {altitudeLabel}
          </dt>
          <dd className="text-sm font-medium tabular-nums">
            {position.aboveHorizon ? `${Math.round(altitude)}°` : belowLabel}
          </dd>
        </div>
      </dl>
    </div>
  );
};

type CalendarPanelProps = {
  date: Date;
  lunar: LunarInfo;
  locale: Locale;
  messages: Messages;
  sunTimes: SunTimes;
  moonPhase: MoonPhaseInfo;
  isoWeek: IsoWeekInfo;
  progress: YearProgress;
  nextEvent: EventCountdown | null;
  tetCountdown: EventCountdown | null;
  featuredCountdown: EventCountdown | null;
  preferences: CalendarPreferences;
  today: Date;
  onSelectDate: (date: Date) => void;
  sunPosition?: SunPosition | null;
  pinnedCountdowns?: EventCountdown[];
  solarTermCountdown?: SolarTermCountdown | null;
  zodiacYearCountdown?: ZodiacYearCountdown | null;
  holidays?: string[];
};

const CalendarPanel: FC<CalendarPanelProps> = ({
  date,
  lunar,
  locale,
  messages,
  sunTimes,
  moonPhase,
  isoWeek,
  progress,
  nextEvent,
  tetCountdown,
  featuredCountdown,
  preferences,
  today,
  onSelectDate,
  sunPosition = null,
  pinnedCountdowns = [],
  solarTermCountdown = null,
  zodiacYearCountdown = null,
  holidays = [],
}) => {
  const quote = quoteForDate(date);
  const zodiac = zodiacMessage(messages, lunar.zodiac);
  const dailyWord = dailyWordFor(date, locale);
  const seasonal = seasonalProduceFor(date);
  const historyEvents = onThisDayFor(date);
  const sunTimeOrNone = (value: Date | null): string =>
    value ? formatShortTime(value, locale, sunTimes.timeZone) : messages.none;
  const timeOrNone = (value: Date | null): string =>
    value ? formatShortTime(value, locale) : messages.none;
  const daylightLabel = (() => {
    if (sunTimes.daylightMinutes === null) return messages.none;
    const hours = Math.floor(sunTimes.daylightMinutes / 60);
    const minutes = sunTimes.daylightMinutes % 60;
    const unit = (value: number, name: 'hour' | 'minute') =>
      new Intl.NumberFormat(locale, {
        style: 'unit',
        unit: name,
        unitDisplay: 'short',
      }).format(value);
    return `${unit(hours, 'hour')} ${unit(minutes, 'minute')}`;
  })();
  const countdownLabel = (countdown: EventCountdown): string =>
    `${countdown.title} · ${formatCountdown(messages, countdown)} (${countdown.date})`;

  return (
    <section>
      <div>
        <h2 className="text-lg font-bold">{messages.calendar}</h2>
        <p className="text-base-content/60 mt-1 text-sm">
          {messages.solarLunarContext}
        </p>
      </div>
      <figure className="border-base-300 mt-4 border p-4">
        <blockquote className="text-sm leading-relaxed font-medium text-balance">
          “{quote.quote}”
        </blockquote>
        <figcaption className="text-base-content/50 mt-2 text-xs font-semibold tracking-[0.12em] uppercase">
          {quote.author}
        </figcaption>
      </figure>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="border-base-300 border p-4">
          <p className="text-base-content/50 text-xs font-semibold tracking-[0.12em] uppercase">
            {messages.wordOfTheDay}
          </p>
          <p className="mt-1 text-sm font-bold">{dailyWord.word}</p>
          <p className="text-base-content/70 mt-1 text-xs leading-relaxed">
            {dailyWord.meaning}
          </p>
        </div>
        <div className="border-base-300 border p-4">
          <p className="text-base-content/50 text-xs font-semibold tracking-[0.12em] uppercase">
            {messages.inSeason}
          </p>
          <p className="mt-1 text-sm leading-relaxed font-medium">
            {seasonal.produce.join(' · ')}
          </p>
        </div>
      </div>
      <div className="border-base-300 mt-4 flex items-center gap-4 border p-4">
        <ZodiacMark zodiac={lunar.zodiac} className="h-16 w-16" />
        <div>
          <p className="text-base-content/50 text-xs font-semibold tracking-[0.12em] uppercase">
            {messages.zodiacYear}
          </p>
          <p className="mt-1 text-xl font-bold">{zodiac}</p>
        </div>
      </div>
      <MiniMonthCalendar
        date={date}
        today={today}
        locale={locale}
        messages={messages}
        onSelectDate={onSelectDate}
      />

      <CalendarGroup title={messages.groupDateMetrics} defaultOpen>
        <dl className="border-base-300 border-t">
          <CalendarRow
            label={messages.solarDate}
            value={formatDateLong(date, locale)}
          />
          <CalendarRow
            label={messages.isoWeek}
            value={`${isoWeek.week} · ${isoWeek.year}`}
          />
          <CalendarRow
            label={messages.dayOfYear}
            value={`${progress.dayOfYear}/${progress.daysInYear}`}
          />
          <CalendarRow
            label={messages.yearProgress}
            value={`${Math.round(progress.fraction * 100)}%`}
          />
        </dl>
      </CalendarGroup>

      <CalendarGroup title={messages.groupSunMoon}>
        <dl className="border-base-300 border-t">
          <CalendarRow
            label={messages.sunrise}
            value={sunTimeOrNone(sunTimes.sunrise)}
          />
          <CalendarRow
            label={messages.sunset}
            value={sunTimeOrNone(sunTimes.sunset)}
          />
          <CalendarRow label={messages.daylight} value={daylightLabel} />
          <CalendarRow
            label={messages.solarNoon}
            value={sunTimeOrNone(sunTimes.solarNoon)}
          />
          <CalendarRow
            label={messages.goldenHourMorning}
            value={
              sunTimes.sunrise && sunTimes.goldenHourEnd
                ? `${sunTimeOrNone(sunTimes.sunrise)}–${sunTimeOrNone(sunTimes.goldenHourEnd)}`
                : messages.none
            }
          />
          <CalendarRow
            label={messages.goldenHourEvening}
            value={
              sunTimes.goldenHour && sunTimes.sunset
                ? `${sunTimeOrNone(sunTimes.goldenHour)}–${sunTimeOrNone(sunTimes.sunset)}`
                : messages.none
            }
          />
          <CalendarRow
            label={messages.moonPhase}
            value={moonPhaseMessage(messages, moonPhase.key)}
          />
          <CalendarRow
            label={messages.illumination}
            value={`${Math.round(moonPhase.illumination * 100)}%`}
          />
          <CalendarRow
            label={messages.moonrise}
            value={sunTimeOrNone(moonPhase.moonrise)}
          />
          <CalendarRow
            label={messages.moonset}
            value={sunTimeOrNone(moonPhase.moonset)}
          />
        </dl>
        {sunPosition ? (
          <SunCompass
            position={sunPosition}
            azimuthLabel={messages.azimuth}
            altitudeLabel={messages.altitude}
            belowLabel={messages.belowHorizon}
          />
        ) : null}
      </CalendarGroup>

      <CalendarGroup title={messages.groupCountdowns}>
        <dl className="border-base-300 border-t">
          <CalendarRow
            label={messages.featuredCountdown}
            value={
              featuredCountdown
                ? countdownLabel(featuredCountdown)
                : messages.noUpcomingEvents
            }
          />
          <CalendarRow
            label={messages.nextEvent}
            value={
              nextEvent ? countdownLabel(nextEvent) : messages.noUpcomingEvents
            }
          />
          <CalendarRow
            label={messages.countdownTet}
            value={
              tetCountdown
                ? countdownLabel(tetCountdown)
                : messages.noUpcomingEvents
            }
          />
          {solarTermCountdown ? (
            <CalendarRow
              label={messages.nextSolarTerm}
              value={`${solarTermCountdown.name} · ${formatCountdown(messages, {
                title: solarTermCountdown.name,
                date: solarTermCountdown.date,
                days: solarTermCountdown.days,
                recurring: true,
              })} (${solarTermCountdown.date})`}
            />
          ) : null}
          {zodiacYearCountdown ? (
            <CalendarRow
              label={messages.nextZodiacYear}
              value={`${zodiacMessage(messages, zodiacYearCountdown.zodiac)} · ${formatCountdown(
                messages,
                {
                  title: zodiacYearCountdown.zodiac,
                  date: zodiacYearCountdown.date,
                  days: zodiacYearCountdown.days,
                  recurring: true,
                }
              )} (${zodiacYearCountdown.date})`}
            />
          ) : null}
          {pinnedCountdowns.map((countdown, index) => (
            <CalendarRow
              key={`${countdown.title}-${index}`}
              label={`${messages.pinnedCountdowns} ${index + 1}`}
              value={countdownLabel(countdown)}
            />
          ))}
        </dl>
      </CalendarGroup>

      <CalendarGroup title={messages.onThisDay}>
        {historyEvents.length > 0 ? (
          <ul className="space-y-2 pt-2">
            {historyEvents.map((event) => (
              <li
                key={`${event.year}-${event.text}`}
                className="flex items-baseline gap-3 text-sm">
                <span className="text-base-content/50 shrink-0 text-xs font-semibold tabular-nums">
                  {event.year < 0 ? `${-event.year} BCE` : event.year}
                  {event.kind === 'birth'
                    ? ` · ${messages.bornLabel}`
                    : event.kind === 'death'
                      ? ` · ${messages.diedLabel}`
                      : ''}
                </span>
                <span className="leading-snug">{event.text}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-base-content/60 pt-2 text-sm">{messages.none}</p>
        )}
      </CalendarGroup>

      <CalendarGroup title={messages.groupLunarCalendar}>
        <dl className="border-base-300 border-t">
          <CalendarRow
            label={messages.lunarDate}
            value={`${lunar.isLeapMonth ? messages.leapLunar : messages.lunar} ${lunar.day}/${lunar.month}`}
          />
          <CalendarRow label={messages.ganZhi} value={lunar.yearGanZhi} />
          <CalendarRow label={messages.monthGanZhi} value={lunar.monthGanZhi} />
          <CalendarRow label={messages.dayGanZhi} value={lunar.dayGanZhi} />
          <CalendarRow label={messages.dayOfficer} value={lunar.dayZhiXing} />
          <CalendarRow
            label={messages.lunarLabels}
            value={`${lunar.dayLabel} · ${lunar.monthLabel}`}
          />
        </dl>
      </CalendarGroup>

      <CalendarGroup title={messages.groupFestivalsObservances}>
        <dl className="border-base-300 border-t">
          {holidays.length > 0 ? (
            <CalendarRow
              label={messages.publicHoliday}
              value={holidays.join(' · ')}
            />
          ) : null}
          <CalendarRow
            label={messages.festival}
            value={
              (preferences.showLunarFestivals
                ? lunar.festivals
                : lunar.solarFestivals
              ).join(' · ') || messages.none
            }
          />
          {preferences.showLunarFestivals ? (
            <CalendarRow
              label={messages.lunarFestivals}
              value={lunar.lunarFestivals.join(' · ') || messages.none}
            />
          ) : null}
          {preferences.showReligiousObservances ? (
            <CalendarRow
              label={messages.religiousObservances}
              value={lunar.religiousObservances.join(' · ') || messages.none}
            />
          ) : null}
        </dl>
      </CalendarGroup>

      <CalendarGroup title={messages.groupSolarAlmanac}>
        <dl className="border-base-300 border-t">
          <CalendarRow
            label={messages.solarTerm}
            value={lunar.solarTerm ?? messages.none}
          />
          <CalendarRow
            label={messages.exactTime}
            value={timeOrNone(lunar.solarTermTime)}
          />
          <CalendarRow
            label={messages.suitableActivities}
            value={lunar.dayYi.join(' · ') || messages.none}
          />
          <CalendarRow
            label={messages.avoidActivities}
            value={lunar.dayJi.join(' · ') || messages.none}
          />
        </dl>
        {preferences.showAuspiciousHours ? (
          <>
            <AlmanacHours
              title={messages.auspiciousHours}
              hours={lunar.auspiciousHours}
              emptyLabel={messages.none}
            />
            <AlmanacHours
              title={messages.inauspiciousHours}
              hours={lunar.inauspiciousHours}
              emptyLabel={messages.none}
            />
          </>
        ) : null}
      </CalendarGroup>
    </section>
  );
};

export default CalendarPanel;
