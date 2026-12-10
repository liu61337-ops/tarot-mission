import * as Location from 'expo-location';

import { devFlag } from '@/lib/dev-flags';
import { errorCode, fetchJson, withTimeout, type NetErrorCode } from '@/lib/net';

/** Which version of a mission to show. */
export type WeatherKind = 'outdoor' | 'indoor' | 'night' | 'neutral';

export type WeatherCondition =
  | 'clear'
  | 'cloudy'
  | 'foggy'
  | 'rainy'
  | 'snowy'
  | 'showers'
  | 'snowShowers'
  | 'stormy';

export type Weather = {
  kind: WeatherKind;
  /** Shown in the current language; `label` is an English fallback for older saved entries. */
  condition?: WeatherCondition;
  label: string;
  tempF?: number;
};

/** On failure the UI explains why in the current language ('denied' / 'error'). */
export type WeatherResult =
  | { status: 'ok'; weather: Weather }
  | { status: 'denied' | 'error'; weather: Weather; detail?: NetErrorCode };

const NEUTRAL: Weather = { kind: 'neutral', label: 'Weather unknown' };

/** Asks for location (only called in Mission mode), then fetches Open-Meteo. */
export async function getTodayWeather(): Promise<WeatherResult> {
  try {
    const perm = devFlag('locationDenied') ? { granted: false } : await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      return { status: 'denied', weather: NEUTRAL };
    }
    const pos =
      (await Location.getLastKnownPositionAsync()) ??
      // A fresh GPS fix can take a long time indoors: give up after 8s and fall back to an any-weather mission.
      (await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }), 8000));
    const { latitude, longitude } = pos.coords;
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(2)}&longitude=${longitude.toFixed(2)}` +
      `&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit&timezone=auto`;
    const data = await fetchJson<{ current: unknown }>(url, { timeoutMs: 8000, source: 'weather' });
    const { temperature_2m, weather_code, is_day } = data.current as {
      temperature_2m: number;
      weather_code: number;
      is_day: number;
    };
    return { status: 'ok', weather: describe(weather_code, temperature_2m, is_day === 1) };
  } catch (e) {
    return { status: 'error', weather: NEUTRAL, detail: errorCode(e) };
  }
}

/** Map WMO weather codes to a simple label and an outdoor / indoor / night mission. */
function describe(code: number, tempF: number, isDay: boolean): Weather {
  let condition: WeatherCondition = 'clear';
  if (code >= 1 && code <= 3) condition = 'cloudy';
  else if (code === 45 || code === 48) condition = 'foggy';
  else if (code >= 51 && code <= 67) condition = 'rainy';
  else if (code >= 71 && code <= 77) condition = 'snowy';
  else if (code >= 80 && code <= 82) condition = 'showers';
  else if (code >= 85 && code <= 86) condition = 'snowShowers';
  else if (code >= 95) condition = 'stormy';

  const t = Math.round(tempF);
  const niceOut = code <= 3 && tempF >= 32;
  const kind: WeatherKind = !isDay ? 'night' : niceOut ? 'outdoor' : 'indoor';
  return { kind, condition, label: `${condition} · ${t}°F`, tempF: t };
}

export const WEATHER_ICON: Record<WeatherKind, string> = {
  outdoor: '☀︎',
  indoor: '☂︎',
  night: '☾',
  neutral: '✦',
};
