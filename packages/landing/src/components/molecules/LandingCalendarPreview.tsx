'use client';

import type { FC } from 'react';
import { useMemo, useState } from 'react';
import { TearOffSheet } from '@open-tear-off-calendar/calendar';
import { getLunarInfo } from '@open-tear-off-calendar/calendar';
import { useIsClient } from '@open-tear-off-calendar/calendar';

const LandingCalendarPreview: FC = () => {
  const ready = useIsClient();
  const [date] = useState(() => new Date());
  const lunar = useMemo(() => getLunarInfo(date), [date]);

  if (!ready) {
    return (
      <div className="border-base-300 bg-base-200 aspect-[9/16] w-full max-w-72 animate-pulse border" />
    );
  }

  return (
    <TearOffSheet
      date={date}
      lunar={lunar}
      tearFrom={null}
      eventCount={0}
      weatherSummary={undefined}
      className="aspect-[9/16] w-full max-w-72"
    />
  );
};

export default LandingCalendarPreview;
