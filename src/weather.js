// Historical weather lookup (Open-Meteo: ERA5 reanalysis, hourly, 1940 → ~5 days ago).
// Nothing is stored; the request only carries coordinates and a date.

const HOURLY = [
  'temperature_2m', 'relative_humidity_2m', 'dew_point_2m', 'surface_pressure',
  'cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high',
  'wind_speed_10m', 'precipitation', 'snowfall',
];

async function getJSON(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.reason || `Weather service error (${res.status})`);
  return body;
}

async function searchPlaces(query, count = 6) {
  const u = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=${count}&language=en`;
  const j = await getJSON(u);
  return (j.results || []).map(p => ({
    name: p.name, admin: p.admin1 || '', country: p.country || '',
    lat: p.latitude, lon: p.longitude, elevation: p.elevation ?? 0,
    label: [p.name, p.admin1, p.country].filter(Boolean).join(', '),
  }));
}

function addDays(date, n) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * @param {number} lat @param {number} lon
 * @param {string} date  YYYY-MM-DD (local date of birth)
 * @param {number|null} hour  local hour of birth 0-23, or null if unknown
 * @returns hourly records in local time: `hours` (the growth window) and `at` (the birth hour)
 */
async function getBirthWeather(lat, lon, date, hour) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Date must be YYYY-MM-DD');
  if (date < '1940-01-01') throw new Error('Weather records start in 1940');
  const u = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}` +
    `&start_date=${date}&end_date=${addDays(date, 1)}&hourly=${HOURLY.join(',')}&timezone=auto`;
  const j = await getJSON(u);
  const h = j.hourly;
  if (!h || !h.time) throw new Error('No weather data for that place and date');
  const all = h.time.map((t, i) => ({
    time: t, T: h.temperature_2m[i], RH: h.relative_humidity_2m[i], Td: h.dew_point_2m[i],
    P: h.surface_pressure[i], cl: h.cloud_cover_low[i], cm: h.cloud_cover_mid[i], ch: h.cloud_cover_high[i],
    wind: h.wind_speed_10m[i], precip: h.precipitation[i], snow: h.snowfall[i],
  })).filter(x => x.T != null && x.RH != null);
  if (all.length < 24) throw new Error('Weather records are not available yet for that date (the archive runs about a week behind)');
  // Known time: the crystal nucleates at the birth hour and grows through the next 12 hours.
  // Unknown time: it grows through the whole day of birth.
  const hours = hour == null ? all.slice(0, 24) : all.slice(hour, hour + 12);
  return { hours, at: hours[0], timezone: j.timezone, elevation: j.elevation ?? 0 };
}

module.exports = { searchPlaces, getBirthWeather };
