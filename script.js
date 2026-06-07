const api_key = "72c5e9b6535e18d5e14d3574eea89f9e";
const api_url = "https://api.openweathermap.org/data/2.5/weather?";

const searchBox = document.querySelector(".search input");
const searchBtn = document.querySelector(".search-btn");
const locationBtn = document.getElementById("locationBtn");
const weatherIcon = document.querySelector(".weather-icon");
const errorDiv = document.querySelector(".error");
const weatherDiv = document.querySelector(".weather");
const loaderDiv = document.querySelector(".loader");
const emptyState = document.querySelector(".empty-state");
const themeBtn = document.getElementById("themeBtn");

const weatherClasses = [
  "weather-clear",
  "weather-clouds",
  "weather-rain",
  "weather-drizzle",
  "weather-snow",
  "weather-mist",
  "weather-fog",
  "weather-haze",
  "weather-thunderstorm",
];

const weatherIcons = {
  clear: `<svg viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="22" fill="url(#clearSun)" />
    <g stroke="url(#clearSun)" stroke-width="3" stroke-linecap="round">
      <line x1="50" y1="10" x2="50" y2="20"/><line x1="50" y1="80" x2="50" y2="90"/>
      <line x1="10" y1="50" x2="20" y2="50"/><line x1="80" y1="50" x2="90" y2="50"/>
      <line x1="22" y1="22" x2="29" y2="29"/><line x1="71" y1="71" x2="78" y2="78"/>
      <line x1="78" y1="22" x2="71" y2="29"/><line x1="29" y1="71" x2="22" y2="78"/>
    </g>
    <defs><radialGradient id="clearSun"><stop stop-color="#fde047"/><stop offset="1" stop-color="#f97316"/></radialGradient></defs>
  </svg>`,
  clouds: `<svg viewBox="0 0 100 100" fill="none">
    <circle cx="62" cy="38" r="16" fill="#fbbf24" opacity="0.85"/>
    <ellipse cx="35" cy="58" rx="18" ry="14" fill="#e2e8f0"/>
    <ellipse cx="55" cy="52" rx="22" ry="16" fill="#f1f5f9"/>
    <ellipse cx="72" cy="58" rx="16" ry="13" fill="#e2e8f0"/>
    <rect x="20" y="58" width="68" height="18" fill="#f1f5f9"/>
  </svg>`,
  rain: `<svg viewBox="0 0 100 100" fill="none">
    <path d="M22 48 Q38 34 54 44 Q68 36 82 46 Q88 54 78 60 L28 60 Q16 60 22 48Z" fill="#94a3b8"/>
    <line x1="35" y1="66" x2="30" y2="78" stroke="#60a5fa" stroke-width="3" stroke-linecap="round"/>
    <line x1="50" y1="66" x2="45" y2="82" stroke="#60a5fa" stroke-width="3" stroke-linecap="round"/>
    <line x1="65" y1="66" x2="60" y2="78" stroke="#60a5fa" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  drizzle: `<svg viewBox="0 0 100 100" fill="none">
    <path d="M22 48 Q38 34 54 44 Q68 36 82 46 Q88 54 78 60 L28 60 Q16 60 22 48Z" fill="#94a3b8"/>
    <circle cx="38" cy="70" r="2" fill="#60a5fa"/><circle cx="52" cy="76" r="2" fill="#60a5fa"/><circle cx="66" cy="70" r="2" fill="#60a5fa"/>
  </svg>`,
  snow: `<svg viewBox="0 0 100 100" fill="none">
    <path d="M22 48 Q38 34 54 44 Q68 36 82 46 Q88 54 78 60 L28 60 Q16 60 22 48Z" fill="#e2e8f0"/>
    <circle cx="38" cy="72" r="3" fill="#fff" stroke="#94a3b8" stroke-width="1"/>
    <circle cx="52" cy="78" r="3" fill="#fff" stroke="#94a3b8" stroke-width="1"/>
    <circle cx="66" cy="72" r="3" fill="#fff" stroke="#94a3b8" stroke-width="1"/>
  </svg>`,
  mist: `<svg viewBox="0 0 100 100" fill="none">
    <path d="M22 48 Q38 34 54 44 Q68 36 82 46 Q88 54 78 60 L28 60 Q16 60 22 48Z" fill="#a8a29e" opacity="0.6"/>
    <line x1="20" y1="72" x2="80" y2="72" stroke="#a8a29e" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
    <line x1="25" y1="82" x2="75" y2="82" stroke="#a8a29e" stroke-width="3" stroke-linecap="round" opacity="0.4"/>
  </svg>`,
  thunderstorm: `<svg viewBox="0 0 100 100" fill="none">
    <path d="M22 48 Q38 34 54 44 Q68 36 82 46 Q88 54 78 60 L28 60 Q16 60 22 48Z" fill="#475569"/>
    <polygon points="48,62 40,76 50,76 44,90" fill="#fbbf24"/>
  </svg>`,
};

function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "dark";
  document.body.classList.toggle("light-theme", savedTheme === "light");
}

function toggleTheme() {
  const isLight = document.body.classList.toggle("light-theme");
  localStorage.setItem("theme", isLight ? "light" : "dark");
}

function setWeatherTheme(condition) {
  document.body.classList.remove(...weatherClasses);
  const key = condition.toLowerCase();
  const cls = weatherClasses.find((c) => c === `weather-${key}`);
  if (cls) document.body.classList.add(cls);
}

function setIcon(condition) {
  const key = condition.toLowerCase();
  const icon =
    weatherIcons[key] ||
    (["mist", "fog", "haze", "smoke", "dust"].includes(key)
      ? weatherIcons.mist
      : key.includes("rain")
        ? weatherIcons.rain
        : weatherIcons.clear);
  weatherIcon.innerHTML = icon;
}

function showLoader() {
  loaderDiv.classList.add("active");
  loaderDiv.setAttribute("aria-hidden", "false");
  loaderDiv.setAttribute("aria-busy", "true");
  weatherDiv.classList.remove("active");
  emptyState.classList.add("hidden");
  hideError();
}

function hideLoader() {
  loaderDiv.classList.remove("active");
  loaderDiv.setAttribute("aria-hidden", "true");
  loaderDiv.setAttribute("aria-busy", "false");
}

function showError(message) {
  errorDiv.querySelector("p").textContent = message;
  errorDiv.classList.add("active");
  weatherDiv.classList.remove("active");
  emptyState.classList.remove("hidden");
  hideLoader();
}

function hideError() {
  errorDiv.classList.remove("active");
}

function showWeather() {
  weatherDiv.classList.add("active");
  emptyState.classList.add("hidden");
  hideLoader();
}

function formatVisibility(meters) {
  if (!meters) return "N/A";
  return meters >= 1000 ? (meters / 1000).toFixed(1) + " km" : meters + " m";
}

function renderWeather(data) {
  const condition = data.weather[0].main;
  const description = data.weather[0].description;

  document.querySelector(".city").textContent =
    data.name + ", " + data.sys.country;
  document.querySelector(".temp-value").textContent = Math.round(
    data.main.temp,
  );
  document.querySelector(".feels-like span").textContent =
    Math.round(data.main.feels_like) + "°C";
  document.querySelector(".condition").textContent = description;
  document.querySelector(".humidity").textContent = data.main.humidity + "%";
  document.querySelector(".wind").textContent =
    Math.round(data.wind.speed) + " km/h";
  document.querySelector(".pressure").textContent = data.main.pressure + " hPa";
  document.querySelector(".visibility").textContent = formatVisibility(
    data.visibility,
  );

  setWeatherTheme(condition);
  setIcon(condition);
  hideError();
  showWeather();
}

async function fetchWeather(url) {
  if (!api_key || api_key === "YOUR_API_KEY") {
    showError("Please add your OpenWeatherMap API key to script.js");
    return;
  }

  showLoader();

  try {
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        showError("City not found. Try a different name.");
      } else {
        showError("Couldn't fetch weather data. Please try again.");
      }
      return;
    }

    renderWeather(await response.json());
  } catch {
    showError("Network error. Check your connection and try again.");
  }
}

function checkWeather(city) {
  fetchWeather(api_url + "q=" + encodeURIComponent(city) + `&appid=${api_key}&units=metric`);
}

function checkWeatherByCoords(lat, lon) {
  fetchWeather(
    api_url + `lat=${lat}&lon=${lon}&appid=${api_key}&units=metric`,
  );
}

function getLocation() {
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }

  showLoader();
  navigator.geolocation.getCurrentPosition(
    (pos) => checkWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
    () => showError("Location access denied. Search for a city instead."),
    { timeout: 10000 },
  );
}

searchBtn.addEventListener("click", () => {
  const city = searchBox.value.trim();
  if (city) checkWeather(city);
});

searchBox.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && searchBox.value.trim()) {
    checkWeather(searchBox.value.trim());
  }
});

locationBtn.addEventListener("click", getLocation);
themeBtn.addEventListener("click", toggleTheme);

initTheme();
