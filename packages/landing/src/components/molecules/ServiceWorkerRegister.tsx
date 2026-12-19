'use client';

import { useEffect } from 'react';

const ServiceWorkerRegister = () => {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;
    const basePath = window.location.pathname.startsWith(
      '/open.tear.off.calendar'
    )
      ? '/open.tear.off.calendar'
      : '';
    navigator.serviceWorker
      .register(`${basePath}/sw.js`)
      .catch(() => undefined);
  }, []);

  return null;
};

export default ServiceWorkerRegister;
