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

export function useForegroundLocation(isActive) {
  const [sample, setSample] = useState(null);

  useEffect(() => {
    if (!isActive) return;

    let isMounted = true;
    let subscription = null;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted' || !isMounted) return;

        const lastKnown = await Location.getLastKnownPositionAsync();
        if (lastKnown?.coords && isMounted) {
          setSample({
            latitude: lastKnown.coords.latitude,
            longitude: lastKnown.coords.longitude,
          });
        }

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 8000,
            distanceInterval: 10,
          },
          (loc) => {
            if (!isMounted || !loc?.coords) return;
            setSample((prev) => {
              if (
                prev &&
                Math.abs(prev.latitude - loc.coords.latitude) < 0.00008 &&
                Math.abs(prev.longitude - loc.coords.longitude) < 0.00008
              ) {
                return prev;
              }
              return {
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude,
              };
            });
          }
        );
      } catch (_) {}
    })();

    return () => {
      isMounted = false;
      if (subscription) {
        subscription.remove();
      }
    };
  }, [isActive]);

  return { sample };
}