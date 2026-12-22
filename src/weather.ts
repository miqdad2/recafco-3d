import { Vector3 } from 'three'
export interface Conditions {
  time: number
  temperature_2m: number
  wind_speed_10m: number
  wind_direction_10m: number
  weather_code: number
  cloud_cover: number
  visibility: number
  precipitation: number
}
// Use the factory district, never the viewer's device location.
export const weatherURL =
  'https://api.open-meteo.com/v1/forecast?latitude=29.00&longitude=48.14&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,precipitation,visibility&timeformat=unixtime'
const kuwaitDate = (ms: number) => new Date(ms + 3 * 3600000)
export const minutesAt = (ms: number) => {
  const d = kuwaitDate(ms)
  return d.getUTCHours() * 60 + d.getUTCMinutes()
}
export function clockText(minutes: number) {
  const h = Math.floor(minutes / 60)
  return (h % 12 || 12) + ':' + String(minutes % 60).padStart(2, '0') + (h < 12 ? ' AM' : ' PM')
}
export function describe(c: Conditions) {
  const code = c.weather_code
  if (code >= 95) return 'Thunderstorm'
  if (code >= 85 || (code >= 71 && code <= 77)) return 'Snow'
  if (code >= 80) return 'Showers'
  if (code >= 61) return 'Rain'
  if (code >= 51) return 'Drizzle'
  if (code === 45 || code === 48) return 'Fog'
  if (c.precipitation > 0) return 'Rain'
  if (c.visibility < 4000) return 'Haze'
  return ['Clear', 'Mostly clear', 'Partly cloudy', 'Overcast'][code] || 'Cloudy'
}
// Approximate local solar elevation and azimuth using the date, longitude and Kuwait's UTC+3 meridian.
export function kuwaitSun(minutes: number) {
  const d = kuwaitDate(Date.now())
  const n =
    1 +
    (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000
  const rad = Math.PI / 180,
    lat = 29 * rad,
    b = ((n - 81) * 2 * Math.PI) / 364
  const eq = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)
  const hour = ((minutes - 720 + eq + 4 * (48.14 - 45)) * rad) / 4,
    dec = 23.44 * rad * Math.sin((2 * Math.PI * (n - 81)) / 365)
  return new Vector3(
    Math.cos(dec) * Math.sin(hour),
    Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hour),
    Math.sin(lat) * Math.cos(dec) * Math.cos(hour) - Math.cos(lat) * Math.sin(dec),
  )
}
export function validWeather(c: Partial<Conditions>): c is Conditions {
  return (
    c &&
    [
      'time',
      'temperature_2m',
      'wind_speed_10m',
      'wind_direction_10m',
      'weather_code',
      'cloud_cover',
      'visibility',
      'precipitation',
    ].every((k) => Number.isFinite(c[k as keyof Conditions])) &&
    Date.now() - c.time! * 1000 < 30 * 60000 &&
    c.time! * 1000 < Date.now() + 120000
  )
}
