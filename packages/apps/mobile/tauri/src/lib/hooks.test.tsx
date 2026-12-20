// @vitest-environment jsdom
import { describe, expect, it, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useIsClient } from '@open-tear-off-calendar/calendar';
import { useOnlineStatus } from '@/lib/use-online';
import { useBattery } from '@/lib/use-battery';
import { useWakeLock } from '@/lib/use-wake-lock';

describe('useIsClient', () => {
  it('becomes true after mounting', () => {
    const { result } = renderHook(() => useIsClient());
    expect(result.current).toBe(true);
  });
});

describe('useOnlineStatus', () => {
  it('reflects navigator.onLine', () => {
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current).toBe(true);
  });

  it('updates when offline/online events fire', () => {
    const { result } = renderHook(() => useOnlineStatus());
    act(() => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
      window.dispatchEvent(new Event('offline'));
    });
    expect(result.current).toBe(false);
    act(() => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
      window.dispatchEvent(new Event('online'));
    });
    expect(result.current).toBe(true);
    vi.restoreAllMocks();
  });
});

describe('useBattery', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when the Battery API is unavailable', () => {
    const { result } = renderHook(() => useBattery());
    expect(result.current).toBeNull();
  });

  it('reports level and charging state when available', async () => {
    const listeners = new Map<string, () => void>();
    const manager = {
      charging: true,
      level: 0.85,
      addEventListener: vi.fn((type: string, listener: () => void) =>
        listeners.set(type, listener)
      ),
      removeEventListener: vi.fn(),
    };
    Object.defineProperty(navigator, 'getBattery', {
      value: vi.fn(() => Promise.resolve(manager)),
      configurable: true,
    });
    const { result } = renderHook(() => useBattery());
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current).toEqual({ charging: true, level: 0.85 });

    act(() => {
      manager.charging = false;
      manager.level = 0.5;
      listeners.get('levelchange')?.();
    });
    expect(result.current).toEqual({ charging: false, level: 0.5 });
    delete (navigator as { getBattery?: unknown }).getBattery;
  });
});

describe('useWakeLock', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete (navigator as { wakeLock?: unknown }).wakeLock;
  });

  it('does nothing when disabled', () => {
    const { result } = renderHook(() => useWakeLock(false));
    expect(result.current).toBe(false);
  });

  it('stays false when the API is unavailable', () => {
    const { result } = renderHook(() => useWakeLock(true));
    expect(result.current).toBe(false);
  });

  it('acquires the wake lock when supported', async () => {
    const sentinel = {
      release: vi.fn(() => Promise.resolve()),
      addEventListener: vi.fn(),
    };
    Object.defineProperty(navigator, 'wakeLock', {
      value: { request: vi.fn(() => Promise.resolve(sentinel)) },
      configurable: true,
    });
    const { result, unmount } = renderHook(() => useWakeLock(true));
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current).toBe(true);
    unmount();
    expect(sentinel.release).toHaveBeenCalled();
  });

  it('reports failure when the request rejects', async () => {
    Object.defineProperty(navigator, 'wakeLock', {
      value: { request: vi.fn(() => Promise.reject(new Error('denied'))) },
      configurable: true,
    });
    const { result } = renderHook(() => useWakeLock(true));
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current).toBe(false);
  });
});
