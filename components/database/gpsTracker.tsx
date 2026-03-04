import * as Location from 'expo-location';

let locationSubscription: Location.LocationSubscription | null = null;

export async function startGPSTracking(
  tourId: number,
  onEntry: (entry: GpsEntry) => void
): Promise<void> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission not granted');
  }

  const enabled = await Location.hasServicesEnabledAsync();
  if (!enabled) {
    throw new Error('Location services are disabled')
  }

  locationSubscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.Highest,
      timeInterval: 5000,
      distanceInterval: 10,
      mayShowUserSettingsDialog: true,
    },
    (location) => {
      const entry: GpsEntry = {
        LATITUDE: location.coords.latitude,
        LONGITUDE: location.coords.longitude,
        TOURID: tourId,
        RECORDTIME: new Date(),
      };

      onEntry(entry);
    }
  );
}

export function stopGPSTracking(): void {
  if (locationSubscription) {
    locationSubscription.remove();
    locationSubscription = null;
  }
}