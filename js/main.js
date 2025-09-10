
const API_KEY = "39541601b2268b0bac64bf5f597e5eb8"; // 🔑 Replace with OpenWeatherMap API Key
let unit = "metric"; // default: Celsius

const cityNameEl = document.getElementById("cityName");
const countryEl = document.getElementById("country");
const localTimeEl = document.getElementById("localTime");
const currentIconEl = document.getElementById("currentIcon");
const tempMainEl = document.getElementById("tempMain");
const condTextEl = document.getElementById("condText");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const pressureEl = document.getElementById("pressure");
const forecastEl = document.getElementById("forecast");

async function fetchWeather(lat, lon) {
  const currentRes = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`
  );
  const forecastRes = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`
  );
  if (!currentRes.ok || !forecastRes.ok) throw new Error("Weather fetch failed");
  const current = await currentRes.json();
  const forecast = await forecastRes.json();
  updateUI(current, forecast);
}

async function searchCity(city) {
  const res = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`
  );
  if (!res.ok) throw new Error("Geocoding failed");
  const data = await res.json();
  if (!data.length) throw new Error("City not found");
  fetchWeather(data[0].lat, data[0].lon);
}

function updateUI(current, forecast) {
  const { name, sys, main, weather, wind, dt, timezone } = current;
  cityNameEl.textContent = name;
  countryEl.textContent = sys.country;
  localTimeEl.textContent = new Date((dt + timezone) * 1000).toLocaleString();
  tempMainEl.textContent = `${Math.round(main.temp)}°${unit === "metric" ? "C" : "F"}`;
  condTextEl.textContent = weather[0].description;
  currentIconEl.src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;
  feelsLikeEl.textContent = `${Math.round(main.feels_like)}°`;
  humidityEl.textContent = `${main.humidity}%`;
  windEl.textContent = `${wind.speed} ${unit === "metric" ? "m/s" : "mph"}`;
  pressureEl.textContent = `${main.pressure} hPa`;

  // background update
  setBackground(weather[0].main);

  // forecast
  forecastEl.innerHTML = "";
  const daily = groupForecast(forecast.list);
  daily.forEach((d) => {
    forecastEl.innerHTML += `
      <div class="bg-white p-3 rounded-lg shadow-sm text-center min-w-[90px]">
        <div class="text-xs text-gray-500">${d.day}</div>
        <img src="https://openweathermap.org/img/wn/${d.icon}@2x.png" class="mx-auto" />
        <div class="text-sm font-medium">${d.max}° / <span class="text-gray-500">${d.min}°</span></div>
      </div>
    `;
  });
}

function groupForecast(list) {
  const days = {};
  list.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const key = date.toDateString();
    if (!days[key]) days[key] = [];
    days[key].push(item);
  });
  return Object.keys(days).slice(0, 5).map((k) => {
    const temps = days[k].map((x) => x.main.temp);
    const min = Math.round(Math.min(...temps));
    const max = Math.round(Math.max(...temps));
    const icon = days[k][0].weather[0].icon;
    return { day: new Date(k).toLocaleDateString("en-US", { weekday: "short" }), min, max, icon };
  });
}

function setBackground(main) {
  document.body.className = ""; // reset
  const key = main.toLowerCase();
  if (key.includes("clear")) document.body.classList.add("clear");
  else if (key.includes("cloud")) document.body.classList.add("clouds");
  else if (key.includes("rain") || key.includes("drizzle")) document.body.classList.add("rain");
  else if (key.includes("snow")) document.body.classList.add("snow");
  else if (key.includes("thunder")) document.body.classList.add("thunderstorm");
  else document.body.classList.add("mist");
}

// Events
document.getElementById("searchBtn").addEventListener("click", () => {
  const city = document.getElementById("searchInput").value.trim();
  if (city) searchCity(city);
});
document.getElementById("locBtn").addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
      () => alert("Location access denied")
    );
  }
});

// On load: detect location
window.addEventListener("load", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
      () => searchCity("New York")
    );
  } else {
    searchCity("New York");
  }
});
