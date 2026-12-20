// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  notificationPermissionGranted,
  notificationsSupported,
  requestNotificationPermission,
  sendEventNotification,
} from '@/lib/notify';

describe('notification bridge in a plain browser context', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    delete (window as { Notification?: unknown }).Notification;
  });

  it('reports unsupported without the Notification API', async () => {
    delete (window as { Notification?: unknown }).Notification;
    expect(await notificationsSupported()).toBe(false);
  });

  it('reports support when the Notification API exists', async () => {
    window.Notification = vi.fn() as unknown as typeof Notification;
    expect(await notificationsSupported()).toBe(true);
  });

  it('reads permission state', async () => {
    window.Notification = vi.fn() as unknown as typeof Notification;
    Object.defineProperty(window.Notification, 'permission', {
      value: 'granted',
      configurable: true,
    });
    expect(await notificationPermissionGranted()).toBe(true);
    Object.defineProperty(window.Notification, 'permission', {
      value: 'denied',
      configurable: true,
    });
    expect(await notificationPermissionGranted()).toBe(false);
  });

  it('resolves true when permission already granted', async () => {
    window.Notification = vi.fn() as unknown as typeof Notification;
    Object.defineProperty(window.Notification, 'permission', {
      value: 'granted',
      configurable: true,
    });
    expect(await requestNotificationPermission()).toBe(true);
  });

  it('resolves false when permission is denied', async () => {
    window.Notification = vi.fn() as unknown as typeof Notification;
    Object.defineProperty(window.Notification, 'permission', {
      value: 'denied',
      configurable: true,
    });
    expect(await requestNotificationPermission()).toBe(false);
  });

  it('requests permission when in default state', async () => {
    window.Notification = vi.fn() as unknown as typeof Notification;
    Object.defineProperty(window.Notification, 'permission', {
      value: 'default',
      configurable: true,
    });
    Object.defineProperty(window.Notification, 'requestPermission', {
      value: vi.fn(() => Promise.resolve('granted')),
      configurable: true,
    });
    expect(await requestNotificationPermission()).toBe(true);
  });

  it('resolves false without the Notification API', async () => {
    delete (window as { Notification?: unknown }).Notification;
    expect(await notificationPermissionGranted()).toBe(false);
    expect(await requestNotificationPermission()).toBe(false);
  });

  it('sends notifications through the browser API', async () => {
    const constructor = vi.fn();
    window.Notification = constructor as unknown as typeof Notification;
    Object.defineProperty(window.Notification, 'permission', {
      value: 'granted',
      configurable: true,
    });
    sendEventNotification('Test title', 'Test body', 'tag-1');
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(constructor).toHaveBeenCalledWith('Test title', {
      body: 'Test body',
      tag: 'tag-1',
    });
  });

  it('swallows constructor errors', async () => {
    window.Notification = vi.fn(() => {
      throw new Error('not allowed');
    }) as unknown as typeof Notification;
    expect(() => sendEventNotification('t', 'b', 'tag')).not.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
});
