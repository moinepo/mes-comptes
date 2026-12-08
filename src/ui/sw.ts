import { registerSW } from 'virtual:pwa-register';

let registration: ServiceWorkerRegistration | undefined;

export function initServiceWorker() {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, r) {
      registration = r;
    },
  });
}

/** Vérifie s'il existe une nouvelle version de l'appli (elle s'installe toute seule). */
export async function checkForUpdate(): Promise<boolean> {
  if (!registration || !navigator.onLine) return false;
  try {
    await registration.update();
    return !!registration.installing || !!registration.waiting;
  } catch {
    return false;
  }
}
