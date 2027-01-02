// weather and local time in the top bar, free open-meteo api
import { readStorage, writeStorage } from "./utils.js";

const GEOCODE_API = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_API = "https://api.open-meteo.com/v1/forecast";
const MINUTE = 60 * 1000;
const REFRESH_AFTER = 15 * MINUTE;
const HIDE_AFTER = 60 * MINUTE; // too old to show
const RETRY_AFTER = 5 * MINUTE;
const TIMEOUT = 6000;

// the geocoder answers with full names
// prettier-ignore
const REGIONS = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
  VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
  USA: "United States", US: "United States", UK: "United Kingdom",
};

const CLOUD = '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>';
const CLOUD_TOP = '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/>';
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  cloud: CLOUD,
  rain: `${CLOUD_TOP}<path d="M16 14v6M8 14v6M12 16v6"/>`,
  snow: `${CLOUD_TOP}<path d="M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01"/>`,
};

const element = document.querySelector("[data-weather]");
const { place } = element.dataset;
const [city] = place.split(",");
let spot = null; // { lat, lon }
let weather = null; // { time, fahrenheit, code, isDay, timezone }
let retryAt = 0;

async function getJSON(url, params) {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(TIMEOUT) });
  if (!response.ok) throw new Error(`http ${response.status}`);
  return response.json();
}

const readCache = (key) => JSON.parse(readStorage("localStorage", key));
const writeCache = (key, value) => writeStorage("localStorage", key, JSON.stringify(value));

/* ---- where ---- */

// how many parts of "Hoboken, NJ, USA" a search result matches
function matchScore(result) {
  const parts = place
    .split(",")
    .slice(1)
    .map((part) => part.trim());
  const names = [result.admin1, result.country, result.country_code];
  return parts.filter((part) => names.includes(part) || names.includes(REGIONS[part.toUpperCase()])).length;
}

async function findSpot() {
  const { lat, lon } = element.dataset;
  if (lat && lon) return { lat, lon };

  const cacheKey = `weather-spot:${place}`;
  const saved = readCache(cacheKey);
  if (saved) return saved;

  const { results } = await getJSON(GEOCODE_API, { name: city, count: 10 });
  const best = results.reduce((top, result) => (matchScore(result) > matchScore(top) ? result : top));
  const found = { lat: best.latitude, lon: best.longitude };
  writeCache(cacheKey, found);
  return found;
}

/* ---- forecast ---- */

// wmo weather code to icon and words
function describe(code, isDay) {
  if (code <= 1) return { icon: isDay ? "sun" : "moon", words: code === 0 ? "clear" : "mostly clear" };
  if (code === 2) return { icon: "cloud", words: "partly cloudy" };
  if (code === 45 || code === 48) return { icon: "cloud", words: "foggy" };
  if (code >= 51 && code <= 57) return { icon: "rain", words: "drizzle" };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { icon: "rain", words: "rain" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { icon: "snow", words: "snow" };
  if (code >= 95) return { icon: "rain", words: "thunderstorms" };
  return { icon: "cloud", words: "cloudy" };
}

async function loadWeather() {
  const { current, timezone } = await getJSON(FORECAST_API, {
    latitude: spot.lat,
    longitude: spot.lon,
    current: "temperature_2m,weather_code,is_day",
    temperature_unit: "fahrenheit",
    timezone: "auto",
  });
  return {
    time: Date.now(),
    fahrenheit: current.temperature_2m,
    code: current.weather_code,
    isDay: current.is_day === 1,
    timezone,
  };
}

async function refresh() {
  const isFresh = weather && Date.now() - weather.time < REFRESH_AFTER;
  if (isFresh || Date.now() < retryAt) return;
  retryAt = Date.now() + RETRY_AFTER;
  try {
    weather = await loadWeather();
    writeCache(`weather:${place}`, weather);
    show();
  } catch (error) {
    console.warn(`[weather] ${error.message}`);
  }
}

/* ---- show ---- */

function localTime() {
  const options = { hour: "numeric", minute: "2-digit", timeZone: weather.timezone };
  return new Date().toLocaleTimeString("en-US", options);
}

function show() {
  if (!weather) return;
  const time = localTime();
  let html = `<span class="wx-time">${time}</span>`;
  let label = `Local time in ${city}: ${time}`;

  if (Date.now() - weather.time < HIDE_AFTER) {
    const { icon, words } = describe(weather.code, weather.isDay);
    const fahrenheit = Math.round(weather.fahrenheit);
    const celsius = Math.round(((weather.fahrenheit - 32) * 5) / 9);
    html = `<svg class="wx-${icon}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[icon]}</svg>
      <span class="wx-temp">${fahrenheit}°F / ${celsius}°C</span>${html}`;
    label = `Weather in ${city}: ${words}, ${fahrenheit}°F (${celsius}°C), local time ${time}`;
  }
  element.innerHTML = html;
  element.setAttribute("aria-label", label);
  element.classList.add("ready");
}

// runs again at the start of every minute
function update() {
  if (!document.hidden) {
    show();
    refresh();
  }
  setTimeout(update, MINUTE - (Date.now() % MINUTE) + 50);
}

export async function setupWeather() {
  try {
    weather = readCache(`weather:${place}`);
    show();
    spot = await findSpot();
    update();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) return;
      show();
      refresh();
    });
  } catch (error) {
    console.warn(`[weather] ${error.message}`);
  }
}
