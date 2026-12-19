'use client';

import { useEffect, useState } from 'react';

export type BatteryState = {
  charging: boolean;
  level: number;
};

type BatteryManager = EventTarget & {
  charging: boolean;
  level: number;
};

type NavigatorWithBattery = Navigator & {
  getBattery?: () => Promise<BatteryManager>;
};

export const useBattery = (): BatteryState | null => {
  const [battery, setBattery] = useState<BatteryState | null>(null);

  useEffect(() => {
    const batteryNavigator = navigator as NavigatorWithBattery;
    if (!batteryNavigator.getBattery) return;

    let manager: BatteryManager | null = null;
    let cancelled = false;
    const update = () => {
      if (!manager || cancelled) return;
      setBattery({ charging: manager.charging, level: manager.level });
    };

    void batteryNavigator
      .getBattery()
      .then((value) => {
        if (cancelled) return;
        manager = value;
        update();
        manager.addEventListener('chargingchange', update);
        manager.addEventListener('levelchange', update);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      manager?.removeEventListener('chargingchange', update);
      manager?.removeEventListener('levelchange', update);
    };
  }, []);

  return battery;
};
