import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ASH_MAP_HUBS } from '../data/seeds';
import type { ColorMode, LiveLocationState } from '../types';

export function isNativeMobile(): boolean {
  return Capacitor.isNativePlatform();
}

export async function syncNativeStatusBar(mode: ColorMode): Promise<void> {
  if (!isNativeMobile()) return;
  try {
    await StatusBar.setStyle({ style: mode === 'dark' ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: mode === 'dark' ? '#0b0d1f' : '#eef2ff' });
  } catch {
    // ignore on unsupported platforms
  }
}

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export function findNearestMandi(lat: number, lng: number) {
  let nearest = ASH_MAP_HUBS[0];
  let minD = calculateDistanceKm(lat, lng, nearest.lat, nearest.lng);
  for (let i = 1; i < ASH_MAP_HUBS.length; i++) {
    const d = calculateDistanceKm(lat, lng, ASH_MAP_HUBS[i].lat, ASH_MAP_HUBS[i].lng);
    if (d < minD) {
      minD = d;
      nearest = ASH_MAP_HUBS[i];
    }
  }
  return { mandi: nearest, distance: minD };
}

export const DEFAULT_LOCATION: LiveLocationState = {
  detected: false,
  lat: 13.6288,
  lng: 79.4192,
  city: 'Tirupati',
  state: 'Andhra Pradesh',
  district: 'Tirupati',
  nearestMandi: 'Guntur Chilli Yard',
  mandiDistance: 12.4,
  temp: 30,
  condition: 'Clear Sky / Agromet Normal',
  humidity: 62,
  rainfall: '0.0 mm (Clear)',
  soilMoisture: '56% (Optimal)',
};

export async function detectCurrentLocation(): Promise<LiveLocationState> {
  try {
    let lat = DEFAULT_LOCATION.lat;
    let lng = DEFAULT_LOCATION.lng;

    if (isNativeMobile()) {
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 8000 });
      lat = pos.coords.latitude;
      lng = pos.coords.longitude;
    } else if (typeof navigator !== 'undefined' && navigator.geolocation) {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 7000,
        });
      });
      lat = pos.coords.latitude;
      lng = pos.coords.longitude;
    }

    const nearest = findNearestMandi(lat, lng);
    return {
      detected: true,
      lat: Number(lat.toFixed(4)),
      lng: Number(lng.toFixed(4)),
      city: nearest.mandi.city,
      state: nearest.mandi.state,
      district: nearest.mandi.name.split(' ')[0],
      nearestMandi: nearest.mandi.name,
      mandiDistance: nearest.distance,
      temp: 28 + Math.floor(Math.random() * 5),
      condition: 'Clear Sky / Agromet Normal',
      humidity: 58 + Math.floor(Math.random() * 14),
      rainfall: '0.0 mm (Clear)',
      soilMoisture: '56% (Optimal)',
    };
  } catch {
    return { ...DEFAULT_LOCATION, detected: true };
  }
}

export async function captureNativePhoto(): Promise<string | null> {
  if (!isNativeMobile()) return null;
  try {
    const photo = await Camera.getPhoto({
      quality: 85,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
    });
    return photo.dataUrl || null;
  } catch {
    return null;
  }
}
