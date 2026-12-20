type TauriNotificationModule = typeof import('@tauri-apps/plugin-notification');

const isTauri = (): boolean =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

const loadTauriNotifications =
  async (): Promise<TauriNotificationModule | null> => {
    if (!isTauri()) return null;
    try {
      return await import('@tauri-apps/plugin-notification');
    } catch {
      return null;
    }
  };

export const notificationsSupported = async (): Promise<boolean> => {
  if (await loadTauriNotifications()) return true;
  return typeof window !== 'undefined' && 'Notification' in window;
};

export const notificationPermissionGranted = async (): Promise<boolean> => {
  const tauri = await loadTauriNotifications();
  if (tauri) {
    try {
      return await tauri.isPermissionGranted();
    } catch {
      return false;
    }
  }
  return (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    Notification.permission === 'granted'
  );
};

export const requestNotificationPermission = async (): Promise<boolean> => {
  const tauri = await loadTauriNotifications();
  if (tauri) {
    try {
      if (await tauri.isPermissionGranted()) return true;
      const permission = await tauri.requestPermission();
      return permission === 'granted';
    } catch {
      return false;
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window))
    return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    return (await Notification.requestPermission()) === 'granted';
  } catch {
    return false;
  }
};

export const sendEventNotification = (
  title: string,
  body: string,
  tag: string
): void => {
  void loadTauriNotifications().then((tauri) => {
    if (tauri) {
      try {
        tauri.sendNotification({ title, body });
        return;
      } catch {}
    }
    try {
      new Notification(title, { body, tag });
    } catch {}
  });
};
