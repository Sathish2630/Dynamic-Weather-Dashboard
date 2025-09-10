// ===== API CONFIG =====
const apiKey = "YOUR_API_KEY"; // 🔑 Replace with your OpenWeatherMap API key
const weatherResult = document.getElementById("weatherResult");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const cityInput = document.getElementById("cityInput");

// ===== Fetch Weather by City Name =====
async function getWeatherByCity(city) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );
    if (!response.ok) {
      throw new Error("City not found");
    }
    const data = await response.json();
    displayWeather(data);
  } catch (error) {
    weatherResult.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

// ===== Fetch Weather by Current Location =====
async function getWeatherByLocation(lat, lon) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    );
    if (!response.ok) {
      throw new Error("Unable to fetch weather");
    }
    const data = await response.json();
    displayWeather(data);
  } catch (error) {
    weatherResult.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

// ===== Display Weather Data =====
function displayWeather(data) {
  const { name } = data;
  const { temp, humidity, pressure } = data.main;
  const { speed } = data.wind;
  const { description, icon } = data.weather[0];

  weatherResult.innerHTML = `
    <div class="weather-card">
      <h3>${name}</h3>
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}">
      <p><strong>Temperature:</strong> ${temp} °C</p>
      <p><strong>Condition:</strong> ${description}</p>
      <p><strong>Humidity:</strong> ${humidity}%</p>
      <p><strong>Wind Speed:</strong> ${speed} m/s</p>
      <p><strong>Pressure:</strong> ${pressure} hPa</p>
    </div>
  `;
}

// ===== Event Listeners =====
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) {
    getWeatherByCity(city);
  }
});

locationBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        getWeatherByLocation(position.coords.latitude, position.coords.longitude);
      },
      () => {
        weatherResult.innerHTML = `<p class="error">Location access denied.</p>`;
      }
    );
  } else {
    weatherResult.innerHTML = `<p class="error">Geolocation not supported.</p>`;
  }
});
