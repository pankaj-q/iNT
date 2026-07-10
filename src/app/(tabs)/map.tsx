import { SymbolView } from 'expo-symbols';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useLocation } from '@/hooks/use-location';
import { useNearbyShops } from '@/hooks/use-shops';
import { useTheme } from '@/hooks/use-theme';

export default function MapScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { location } = useLocation();
  const mapRef = useRef<MapView>(null);
  const regionWasSet = useRef(false);

  const { shops } = useNearbyShops(
    location?.coords.latitude,
    location?.coords.longitude,
  );

  const initialRegion = {
    latitude: location?.coords.latitude ?? 40.7128,
    longitude: location?.coords.longitude ?? -74.006,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  useEffect(() => {
    if (location && !regionWasSet.current) {
      mapRef.current?.animateToRegion(
        {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        500,
      );
      regionWasSet.current = true;
    }
  }, [location]);

  const recenter = useCallback(() => {
    if (location) {
      mapRef.current?.animateToRegion(
        {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        500,
      );
    }
  }, [location]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        userLocationCalloutEnabled
      >
        {shops.map((shop) => (
          <Marker
            key={shop.id}
            coordinate={{
              latitude: shop.latitude,
              longitude: shop.longitude,
            }}
            pinColor={shop.category.color}
          >
            <Callout onPress={() => router.push(`/shop/${shop.id}` as any)}>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{shop.name}</Text>
                <Text style={styles.calloutSubtitle}>{shop.category.name}</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      <View
        style={[
          styles.headerOverlay,
          { paddingTop: insets.top + Spacing.three },
        ]}>
        <View style={[styles.header, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView
            tintColor={theme.text}
            name={{ ios: 'map.fill', web: 'map.fill', android: 'map' } as any}
            size={16}
          />
          <Text style={[styles.headerText, { color: theme.text }]}>
            {shops.length} shops nearby
          </Text>
        </View>
      </View>

      <Pressable
        onPress={recenter}
        style={[styles.recenterBtn, { backgroundColor: theme.backgroundElement }]}>
        <SymbolView
          tintColor={theme.text}
          name={{ ios: 'location', web: 'location', android: 'my_location' } as any}
          size={20}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  recenterBtn: {
    position: 'absolute',
    bottom: 120,
    right: Spacing.four,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  callout: {
    padding: Spacing.two,
    maxWidth: 160,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  calloutSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});
