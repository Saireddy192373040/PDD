import type { LiveLocationState } from '../types';

export const DEFAULT_LOCATION: LiveLocationState = {
  detected: false,
  lat: 17.385,
  lng: 78.4867,
  city: 'Hyderabad',
  state: 'Telangana',
  district: 'Hyderabad',
  nearestMandi: 'Bowenpally Mandi',
  mandiDistance: 12,
  temp: 29,
  condition: 'Clear',
  humidity: 58,
  rainfall: '0 mm',
  soilMoisture: '42%',
};

export function isNativeMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.protocol === 'file:' ||
    /wv|Android.*Version\/\d+/i.test(window.navigator.userAgent)
  );
}

export async function syncNativeStatusBar(_mode?: string): Promise<void> {
  // Handled natively by MainActivity theme
}

export async function detectCurrentLocation(): Promise<LiveLocationState> {
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 8000,
        })
      );
      return {
        ...DEFAULT_LOCATION,
        detected: true,
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
    } catch {
      // Fallback to default location
    }
  }
  return DEFAULT_LOCATION;
}

export async function captureNativePhoto(): Promise<string | null> {
  return null;
}
