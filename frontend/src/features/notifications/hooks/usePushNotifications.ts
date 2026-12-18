import { useEffect, useState } from "react";
import { useDeviceId } from "@/shared/hooks/useDeviceId";
import { fetchVapidPublicKeyApi, subscribeToPushApi, unsubscribeFromPushApi } from "@/features/notifications/api/push";
import { tNow } from "@/i18n";

const isSupported =
  typeof window !== "undefined" &&
  "Notification" in window &&
  "serviceWorker" in navigator &&
  "PushManager" in window;

// pushManager.subscribe() needs the VAPID public key as a Uint8Array, not the
// base64url string the backend sends it as.
function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const base64Safe = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64Safe);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

// navigator.serviceWorker.ready never settles when no service worker is registered (the dev
// server has it turned off, see vite.config.ts) - without a limit the switch spins forever.
const SERVICE_WORKER_TIMEOUT_MS = 5000;

function serviceWorkerReady(): Promise<ServiceWorkerRegistration> {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(tNow("settings.notifications.noServiceWorker"))),
        SERVICE_WORKER_TIMEOUT_MS,
      ),
    ),
  ]);
}

export function usePushNotifications() {
  const deviceId = useDeviceId();
  const [permission, setPermission] = useState<NotificationPermission>(
    isSupported ? Notification.permission : "denied",
  );
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // null = still checking. false = this build has no service worker, so push can't work.
  const [hasServiceWorker, setHasServiceWorker] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isSupported) return;

    navigator.serviceWorker
      .getRegistration()
      .then(async (registration) => {
        setHasServiceWorker(!!registration);
        if (!registration) {
          // On the very first visit the worker may register a moment after this screen opens
          navigator.serviceWorker.ready.then(() => setHasServiceWorker(true));
          return;
        }
        const subscription = await registration.pushManager.getSubscription();
        setIsSubscribed(!!subscription);
      })
      .catch(() => setHasServiceWorker(false));
  }, []);

  const subscribe = async () => {
    if (!isSupported) return;
    setIsLoading(true);

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") return;

      const registration = await serviceWorkerReady();
      const vapidPublicKey = await fetchVapidPublicKeyApi();

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });

      await subscribeToPushApi(deviceId, subscription);
      setIsSubscribed(true);
    } finally {
      setIsLoading(false);
    }
  };

  const unsubscribe = async () => {
    if (!isSupported) return;
    setIsLoading(true);

    try {
      const registration = await serviceWorkerReady();
      const subscription = await registration.pushManager.getSubscription();
      await subscription?.unsubscribe();
      await unsubscribeFromPushApi(deviceId);
      setIsSubscribed(false);
    } finally {
      setIsLoading(false);
    }
  };

  return { isSupported, hasServiceWorker, permission, isSubscribed, isLoading, subscribe, unsubscribe };
}
