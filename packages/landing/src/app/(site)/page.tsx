import type { Metadata } from 'next';
import Link from 'next/link';
import type { FC } from 'react';
import {
  PiChargingStation,
  PiClockCountdown,
  PiDeviceMobile,
  PiHouse,
  PiMoonStars,
  PiWifiSlash,
} from 'react-icons/pi';
import CTA from '@/components/molecules/CTA';
import Features from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import LandingCalendarPreview from '@/components/molecules/LandingCalendarPreview';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const FEATURES = [
  {
    title: 'Midnight tear-off',
    body: 'At exactly 00:00 local time, yesterday’s sheet animates away and the new date is already underneath.',
    icon: PiClockCountdown,
  },
  {
    title: 'Lunar, weather and events',
    body: 'The large solar date stays dominant while lunar context, coordinate-based weather and reminders remain legible below it.',
    icon: PiMoonStars,
  },
  {
    title: 'Offline after first load',
    body: 'The app shell, lunar calendar and local events keep working without internet. Weather clearly reports when a connection is required.',
    icon: PiWifiSlash,
  },
];

const STEPS = [
  {
    title: 'Open the calendar once',
    body: 'Use the old device’s browser while online so the app shell and weather cache can be stored locally.',
    icon: PiHouse,
  },
  {
    title: 'Add it to the home screen',
    body: 'The manifest requests fullscreen portrait display, making the browser behave like a small calendar appliance.',
    icon: PiDeviceMobile,
  },
  {
    title: 'Keep it powered',
    body: 'Lower the brightness, disable sleep where appropriate and leave the device on its charger.',
    icon: PiChargingStation,
  },
];

const Home: FC = () => (
  <main>
    <Hero
      title="Turn a retired phone into a tear-off calendar that changes at midnight."
      description="An offline-first vertical calendar for old phones and tablets, with lunar dates, coordinate-based weather, local events and a daily tear-off animation."
      primary={{ label: 'Open the calendar', href: '/calendar/' }}
      secondary={{ label: 'Setup steps', href: '#setup' }}
      stats={[
        { value: '9:16', label: 'portrait sheet' },
        { value: '00:00', label: 'local tear-off' },
        { value: '0', label: 'accounts required' },
      ]}>
      <Link
        href="/calendar/"
        className="mx-auto block w-full max-w-72"
        aria-label="Open the live calendar">
        <LandingCalendarPreview />
      </Link>
    </Hero>

    <Features
      title="One sheet, three jobs, nothing extra."
      description="The calendar behaves like a small always-on appliance rather than a web page that needs managing."
      features={FEATURES}
    />

    <section id="setup" className="border-base-content/10 border-t py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <div className="mb-12 max-w-2xl">
          <h2 className="text-base-content m-0 text-3xl leading-tight font-bold tracking-normal text-balance">
            Put an old device back to work.
          </h2>
          <p className="text-base-content/60 mt-3 text-lg">
            Setup is deliberately short because the calendar has no accounts,
            sync service or remote control surface.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <article
                key={step.title}
                className="border-base-300 bg-base-100 border p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div className="bg-primary/10 text-primary flex h-11 w-11 items-center justify-center rounded-full">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-base-content/35 text-2xl font-bold tabular-nums">
                    {index + 1}
                  </span>
                </div>
                <h3 className="text-base-content m-0 mb-2 text-lg leading-tight font-semibold text-balance">
                  {step.title}
                </h3>
                <p className="text-base-content/60 text-sm">{step.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>

    <CTA
      title="Ready to use the device as a calendar?"
      description="Open the live view once while online, then leave it running as an always-on tear-off calendar."
      primary={{ label: 'Open the calendar', href: '/calendar/' }}
      secondary={{
        label: 'View source',
        href: 'https://github.com/hieudoanm/open.tear.off.calendar',
        external: true,
      }}
    />
  </main>
);

export default Home;
