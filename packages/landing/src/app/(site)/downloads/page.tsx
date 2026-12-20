import type { Metadata } from 'next';
import type { FC } from 'react';
import {
  PiAndroidLogo,
  PiAppleLogo,
  PiDeviceMobile,
  PiGlobe,
  PiTerminal,
} from 'react-icons/pi';
import DownloadsTemplate from '@/components/templates/DownloadsTemplate';
import type { DownloadCell } from '@/components/templates/DownloadsTemplate';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    'Download Open Tear-Off Calendar — Android APK, unsigned iOS archive, installable web app and build-from-source instructions.',
  alternates: { canonical: '/downloads/' },
};

const GITHUB = 'https://github.com/hieudoanm/open.tear.off.calendar';
const ASSET = `${GITHUB}/releases/latest/download`;

const MOBILE: DownloadCell[] = [
  {
    name: 'Android',
    icon: PiAndroidLogo,
    desc: 'Debug-signed APK of the Tauri shell — sideload it on a retired phone or tablet and it opens straight into the calendar.',
    assets: [
      {
        label: 'Android APK',
        href: `${ASSET}/open-tear-off-calendar-android.apk`,
      },
    ],
  },
  {
    name: 'iOS',
    icon: PiAppleLogo,
    desc: 'Unsigned .xcarchive of the Tauri iOS build — open it in Xcode, sign with your own team and deploy to your device.',
    assets: [
      {
        label: 'iOS (.xcarchive.zip)',
        href: `${ASSET}/open-tear-off-calendar-ios.xcarchive.zip`,
      },
    ],
  },
  {
    name: 'Web app (PWA)',
    icon: PiGlobe,
    desc: 'Progressive web app — build the static export and host it anywhere, then use “Add to Home Screen” for a full-screen offline install.',
    assets: [
      {
        label: 'Source on GitHub',
        href: GITHUB,
      },
    ],
  },
];

const SOURCE_STEPS: { label: string; cmd: string }[] = [
  {
    label: 'Web app',
    cmd: 'git clone https://github.com/hieudoanm/open.tear.off.calendar && cd open.tear.off.calendar && pnpm install && pnpm --filter @open-tear-off-calendar/mobile dev',
  },
  {
    label: 'Android APK',
    cmd: 'cd open.tear.off.calendar/packages/apps/mobile/tauri && pnpm tauri:android:init && pnpm tauri:android:build',
  },
  {
    label: 'iOS archive',
    cmd: 'cd open.tear.off.calendar/packages/apps/mobile/tauri && pnpm tauri:ios:init && pnpm tauri:ios:build',
  },
];

const Downloads: FC = () => (
  <DownloadsTemplate
    title="Download Tear-off Calendar"
    tagline="Put a living tear-off calendar on a retired phone or tablet — Android APK, iOS archive or the installable web app."
    releaseUrl={`${GITHUB}/releases/latest`}
    sections={[
      {
        icon: PiDeviceMobile,
        title: 'Mobile',
        cells: MOBILE,
      },
    ]}
    panels={[
      {
        icon: PiGlobe,
        title: 'Install as a web app',
        content: (
          <p className="text-base-content/60 text-sm">
            The calendar ships as a progressive web app under{' '}
            <code>packages/apps/mobile/tauri</code>: build the static export,
            host it on any static server, open it in the device browser, connect
            once so the offline snapshot is cached, then choose{' '}
            <strong>Add to Home Screen</strong>. It launches full screen, works
            offline and tears itself over at midnight — no app store required.
          </p>
        ),
      },
      {
        icon: PiTerminal,
        title: 'Build from source',
        content: (
          <>
            <p className="text-base-content/60 mb-4 text-sm">
              Everything is open source — the app is a Next.js static export
              wrapped in a Tauri v2 shell for Android and iOS.
            </p>
            <div className="space-y-3">
              {SOURCE_STEPS.map((step) => (
                <div key={step.label}>
                  <div className="text-base-content/70 mb-1 text-xs font-semibold tracking-wide uppercase">
                    {step.label}
                  </div>
                  <pre className="bg-base-300 overflow-x-auto rounded-lg p-3 font-mono text-xs">
                    <code>{step.cmd}</code>
                  </pre>
                </div>
              ))}
            </div>
          </>
        ),
      },
    ]}
  />
);

export default Downloads;
