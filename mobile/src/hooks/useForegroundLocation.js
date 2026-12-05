import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import * as Location from 'expo-location';

export function useAppActive() {
  const [active, setActive] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      setActive(nextState === 'active');
    });
    return () => sub.remove();
  }, []);

  return active;
}

// On Android every permission *request* opens a system activity, even when the permission is
// already granted (it is then invisible). That activity pauses the app, so AppState goes
// 'background' and back to 'active', which re-ran the location effect, which requested again.
// In release builds this looped ~3 times per second: the keyboard closed and reopened and the
// map's location dot blinked on every cycle. So check first (no UI), and ask the user at most
// once per app session; a later grant from system settings is still picked up by the check.
let permissionRequest = null;

export async function ensureLocationPermission() {
  const current = await Location.getForegroundPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  permissionRequest = permissionRequest || Location.requestForegroundPermissionsAsync().catch(() => ({ granted: false }));
  return Boolean((await permissionRequest).granted);
}

// The geofence only uses fixes that are at most 15 s old with accuracy within 25 m
// (src/location/geofence.js), so keep high accuracy and a steady update interval.
const WATCH_OPTIONS = { accuracy: Location.Accuracy.High, timeInterval: 3000, distanceInterval: 0 };

function toSample(location) {
  const { latitude, longitude, accuracy } = location.coords;
  return {
    latitude,
    longitude,
    accuracy: Number.isFinite(accuracy) ? accuracy : undefined,
    timestamp: location.timestamp,
  };
}

export function useForegroundLocation(isActive) {
  const [sample, setSample] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isActive) return undefined;
    let cancelled = false;
    let subscription = null;

    (async () => {
      try {
        if (!(await ensureLocationPermission())) {
          if (!cancelled) setError('Izin lokasi belum diberikan. Aktifkan izin lokasi BRAGAm di pengaturan, lalu coba lagi.');
          return;
        }
        const lastKnown = await Location.getLastKnownPositionAsync();
        if (!cancelled && lastKnown?.coords) setSample(toSample(lastKnown));

        const sub = await Location.watchPositionAsync(WATCH_OPTIONS, (location) => {
          if (cancelled || !location?.coords) return;
          setSample(toSample(location));
          setError(null);
        });
        // The screen may have closed while the watcher was starting: never leak it.
        if (cancelled) sub.remove();
        else subscription = sub;
      } catch (_) {
        if (!cancelled) setError('Gagal membaca GPS. Pastikan layanan lokasi aktif, lalu coba lagi.');
      }
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [isActive, attempt]);

  return {
    sample,
    error,
    loading: Boolean(isActive && !sample && !error),
    retry: () => {
      setError(null);
      setAttempt((n) => n + 1);
    },
  };
}
