import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { startTransition, useCallback, useEffect, useState } from 'react';

const CONSENT_KEY = '@int_privacy_consent';

export function useLocation() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [consented, setConsented] = useState(false);
  const [denied, setDenied] = useState(false);

  const requestLocation = useCallback(async () => {
    try {
      // Check privacy consent first
      const consent = await AsyncStorage.getItem(CONSENT_KEY);
      if (consent !== 'granted') {
        setError('Location consent required');
        setLoading(false);
        return;
      }

      setConsented(true);
      setLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setDenied(true);
        setError('Location permission denied');
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(loc);
      setDenied(false);
    } catch {
      setError('Could not get location');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    startTransition(() => requestLocation());
  }, [requestLocation]);

  return { location, error, loading, refresh: requestLocation, consented, denied };
}
