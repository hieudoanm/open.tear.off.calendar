import { useEffect, useState } from 'react';

type WakeLockSentinelLike = {
  release: () => Promise<void>;
  addEventListener: (type: string, listener: () => void) => void;
};

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
};

export const useWakeLock = (enabled: boolean): boolean => {
  const [acquired, setAcquired] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const nav = navigator as NavigatorWithWakeLock;
    if (!nav.wakeLock) return;

    let sentinel: WakeLockSentinelLike | null = null;
    let stopped = false;

    const request = async () => {
      try {
        const next = await nav.wakeLock!.request('screen');
        if (stopped) {
          void next.release();
          return;
        }
        sentinel = next;
        setAcquired(true);
        next.addEventListener('release', () => setAcquired(false));
      } catch {
        setAcquired(false);
      }
    };

    const reacquire = () => {
      if (document.visibilityState === 'visible') void request();
    };

    void request();
    document.addEventListener('visibilitychange', reacquire);

    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', reacquire);
      if (sentinel) void sentinel.release();
    };
  }, [enabled]);

  return enabled && acquired;
};
