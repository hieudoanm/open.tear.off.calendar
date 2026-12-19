import type { Metadata } from 'next';
import type { FC } from 'react';
import CalendarExperience from '@/components/molecules/CalendarExperience';

export const metadata: Metadata = {
  title: 'Calendar',
  description:
    'The live full-screen tear-off calendar for an old phone or tablet.',
  alternates: { canonical: '/calendar/' },
};

const CalendarPage: FC = () => <CalendarExperience />;

export default CalendarPage;
