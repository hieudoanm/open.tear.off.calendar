// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const isPermissionGranted = vi.fn();
const requestPermission = vi.fn();
const sendNotification = vi.fn();

vi.mock('@tauri-apps/plugin-notification', () => ({
  isPermissionGranted,
  requestPermission,
  sendNotification,
}));

const importNotify = async () => {
  vi.resetModules();
  return import('@/lib/notify');
};

describe('notification bridge inside the Tauri shell', () => {
  beforeEach(() => {
    (window as { __TAURI_INTERNALS__?: object }).__TAURI_INTERNALS__ = {};
    isPermissionGranted.mockReset();
    requestPermission.mockReset();
    sendNotification.mockReset();
  });

  afterEach(() => {
    delete (window as { __TAURI_INTERNALS__?: object }).__TAURI_INTERNALS__;
  });

  it('reports support through the plugin', async () => {
    const { notificationsSupported } = await importNotify();
    expect(await notificationsSupported()).toBe(true);
  });

  it('reads plugin permission state', async () => {
    isPermissionGranted.mockResolvedValue(true);
    const { notificationPermissionGranted } = await importNotify();
    expect(await notificationPermissionGranted()).toBe(true);
    isPermissionGranted.mockResolvedValue(false);
    expect(await notificationPermissionGranted()).toBe(false);
  });

  it('returns false when the plugin permission check throws', async () => {
    isPermissionGranted.mockRejectedValue(new Error('ipc down'));
    const { notificationPermissionGranted } = await importNotify();
    expect(await notificationPermissionGranted()).toBe(false);
  });

  it('short-circuits when permission is already granted', async () => {
    isPermissionGranted.mockResolvedValue(true);
    const { requestNotificationPermission } = await importNotify();
    expect(await requestNotificationPermission()).toBe(true);
    expect(requestPermission).not.toHaveBeenCalled();
  });

  it('requests permission through the plugin', async () => {
    isPermissionGranted.mockResolvedValue(false);
    requestPermission.mockResolvedValue('granted');
    const { requestNotificationPermission } = await importNotify();
    expect(await requestNotificationPermission()).toBe(true);
    requestPermission.mockResolvedValue('denied');
    expect(await requestNotificationPermission()).toBe(false);
  });

  it('returns false when the plugin request throws', async () => {
    isPermissionGranted.mockResolvedValue(false);
    requestPermission.mockRejectedValue(new Error('ipc down'));
    const { requestNotificationPermission } = await importNotify();
    expect(await requestNotificationPermission()).toBe(false);
  });

  it('sends notifications through the plugin', async () => {
    const { sendEventNotification } = await importNotify();
    sendEventNotification('Native title', 'Native body', 'tag-2');
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(sendNotification).toHaveBeenCalledWith({
      title: 'Native title',
      body: 'Native body',
    });
  });

  it('falls back when the plugin send throws', async () => {
    sendNotification.mockImplementation(() => {
      throw new Error('send failed');
    });
    const constructor = vi.fn();
    window.Notification = constructor as unknown as typeof Notification;
    const { sendEventNotification } = await importNotify();
    sendEventNotification('Fallback title', 'body', 'tag-3');
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(constructor).toHaveBeenCalledWith('Fallback title', {
      body: 'body',
      tag: 'tag-3',
    });
    delete (window as { Notification?: unknown }).Notification;
  });
});
