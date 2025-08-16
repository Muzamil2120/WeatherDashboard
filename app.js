// API Configuration
const API_KEY = "4b19701b85bfef3a6d4fd796b50576af3"; // Replace with your actual OpenWeatherMap API key
const API_BASE_URL = "https://api.openweathermap.org/data/2.5/";

// DOM Elements
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const cityInput = document.getElementById("cityInput");
const weatherContainer = document.getElementById("weatherContainer");
const cityNameEl = document.getElementById("cityName");
const temperatureEl = document.getElementById("temperature");
const descriptionEl = document.getElementById("description");
const weatherIconEl = document.getElementById("weatherIcon");
const forecastEl = document.getElementById("forecast");
const loadingEl = document.getElementById("loading");
const celsiusBtn = document.getElementById("celsiusBtn");
const fahrenheitBtn = document.getElementById("fahrenheitBtn");
const refreshBtn = document.getElementById("refreshBtn");
const backBtn = document.getElementById("backBtn");
const favoriteBtn = document.getElementById("favoriteBtn");
const favoritesContainer = document.getElementById("favoritesContainer");
const favoritesList = document.getElementById("favoritesList");
const cityBtns = document.querySelectorAll(".city-btn");

// Weather details elements
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("windSpeed");
const pressureEl = document.getElementById("pressure");

// Global variables
let currentUnit = "celsius";
let currentCity = "";
let favorites = JSON.parse(localStorage.getItem("weatherFavorites")) || [];

// Initialize the app
function init() {
    // Add event listeners
    searchBtn.addEventListener("click", handleSearch);
    locationBtn.addEventListener("click", fetchByLocation);
    celsiusBtn.addEventListener("click", () => toggleUnit("celsius"));
    fahrenheitBtn.addEventListener("click", () => toggleUnit("fahrenheit"));
    refreshBtn.addEventListener("click", refreshWeather);
    backBtn.addEventListener("click", backToSearch);
    favoriteBtn.addEventListener("click", toggleFavorite);
    
    // Add event listeners to city buttons
    cityBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const city = btn.getAttribute("data-city");
            fetchWeather(city);
        });
    });
    
    // Display favorites if any
    displayFavorites();
    
    // Check if there's a last searched city in localStorage
    const lastCity = localStorage.getItem("lastSearchedCity");
    if (lastCity) {
        cityInput.value = lastCity;
    }
    
    // Add enter key support for search
    cityInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    });
}

// Handle search
function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        localStorage.setItem("lastSearchedCity", city);
        fetchWeather(city);
    } else {
        showNotification("Please enter a city name");
    }
}

// Fetch weather by city
async function fetchWeather(city) {
    showLoading();
    currentCity = city;
    try {
        // FIXED: Using API_BASE_URL and API_KEY variables
        const res = await fetch(`${API_BASE_URL}weather?q=${city}&appid=${API_KEY}&units=metric`);
        if (!res.ok) throw new Error("City not found");
        const data = await res.json();
        displayCurrentWeather(data);
        fetchForecast(data.coord.lat, data.coord.lon);
        updateFavoriteButton();
    } catch (error) {
        showNotification(error.message);
    } finally {
        hideLoading();
    }
}

// Fetch forecast
async function fetchForecast(lat, lon) {
    try {
        // FIXED: Using API_BASE_URL and API_KEY variables
        const res = await fetch(`${API_BASE_URL}forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const data = await res.json();
        displayForecast(data);
    } catch (error) {
        showNotification("Error fetching forecast data");
    }
}

// Display current weather
function displayCurrentWeather(data) {
    // Change background based on weather condition
    const weatherCondition = data.weather[0].main.toLowerCase();
    if (weatherCondition.includes("clear")) {
        document.body.style.background = "linear-gradient(135deg, #56CCF2, #2F80ED)";
    } else if (weatherCondition.includes("cloud")) {
        document.body.style.background = "linear-gradient(135deg, #757F9A, #D7DDE8)";
    } else if (weatherCondition.includes("rain") || weatherCondition.includes("drizzle")) {
        document.body.style.background = "linear-gradient(135deg, #3A7BD5, #3A6073)";
    } else if (weatherCondition.includes("thunderstorm")) {
        document.body.style.background = "linear-gradient(135deg, #141E30, #243B55)";
    } else if (weatherCondition.includes("snow")) {
        document.body.style.background = "linear-gradient(135deg, #E6DADA, #274046)";
    } else {
        document.body.style.background = "linear-gradient(135deg, #1a2a6c, #b21f1f, #fdbb2d)";
    }
    
    cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
    const temp = currentUnit === "celsius" ? 
        Math.round(data.main.temp) : 
        Math.round(data.main.temp * 9/5 + 32);
    temperatureEl.textContent = `${temp}°${currentUnit === "celsius" ? "C" : "F"}`;
    descriptionEl.textContent = data.weather[0].description;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    
    // Additional weather details
    const feelsLike = currentUnit === "celsius" ? 
        Math.round(data.main.feels_like) : 
        Math.round(data.main.feels_like * 9/5 + 32);
    feelsLikeEl.textContent = `${feelsLike}°${currentUnit === "celsius" ? "C" : "F"}`;
    humidityEl.textContent = `${data.main.humidity}%`;
    windSpeedEl.textContent = `${data.wind.speed} m/s`;
    pressureEl.textContent = `${data.main.pressure} hPa`;
    
    weatherContainer.classList.remove("hidden");
}

// Display forecast
function displayForecast(data) {
    forecastEl.innerHTML = "";
    
    // Get one forecast per day (at noon)
    const dailyForecasts = data.list.filter(item => item.dt_txt.includes("12:00:00"));
    
    // If we don't have 5 days, use the first 5 items
    const forecasts = dailyForecasts.length >= 5 ? dailyForecasts : data.list.slice(0, 5);
    
    forecasts.forEach(day => {
        const date = new Date(day.dt_txt);
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
        const temp = currentUnit === "celsius" ? 
            Math.round(day.main.temp) : 
            Math.round(day.main.temp * 9/5 + 32);
        
        forecastEl.innerHTML += `
            <div>
                <p>${dayName}</p>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="">
                <p>${temp}°</p>
            </div>
        `;
    });
}

// Toggle temperature unit
function toggleUnit(unit) {
    currentUnit = unit;
    celsiusBtn.classList.toggle("active", unit === "celsius");
    fahrenheitBtn.classList.toggle("active", unit === "fahrenheit");
    
    // Refresh weather data with new unit
    if (currentCity) {
        fetchWeather(currentCity);
    }
}

// Refresh weather data
function refreshWeather() {
    if (currentCity) {
        fetchWeather(currentCity);
        showNotification("Weather data refreshed");
    }
}

// Back to search
function backToSearch() {
    weatherContainer.classList.add("hidden");
    cityInput.focus();
}

// Toggle favorite
function toggleFavorite() {
    const cityIndex = favorites.indexOf(currentCity);
    
    if (cityIndex === -1) {
        // Add to favorites
        favorites.push(currentCity);
        showNotification(`${currentCity} added to favorites`);
    } else {
        // Remove from favorites
        favorites.splice(cityIndex, 1);
        showNotification(`${currentCity} removed from favorites`);
    }
    
    // Update localStorage
    localStorage.setItem("weatherFavorites", JSON.stringify(favorites));
    
    // Update UI
    updateFavoriteButton();
    displayFavorites();
}

// Update favorite button
function updateFavoriteButton() {
    const isFavorite = favorites.includes(currentCity);
    favoriteBtn.innerHTML = isFavorite ? 
        '<i class="fas fa-star"></i> Remove from Favorites' : 
        '<i class="far fa-star"></i> Add to Favorites';
}

// Display favorites
function displayFavorites() {
    favoritesList.innerHTML = "";
    
    if (favorites.length === 0) {
        favoritesContainer.classList.add("hidden");
        return;
    }
    
    favoritesContainer.classList.remove("hidden");
    
    favorites.forEach(city => {
        const favoriteItem = document.createElement("div");
        favoriteItem.className = "favorite-item";
        favoriteItem.innerHTML = `<i class="fas fa-star"></i> ${city}`;
        favoriteItem.addEventListener("click", () => fetchWeather(city));
        favoritesList.appendChild(favoriteItem);
    });
}

// Fetch weather by current location
function fetchByLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                fetchWeatherByCoords(latitude, longitude);
            },
            () => {
                hideLoading();
                showNotification("Unable to fetch location");
            }
        );
    } else {
        showNotification("Geolocation is not supported");
    }
}

async function fetchWeatherByCoords(lat, lon) {
    try {
        const res = await fetch(`${API_BASE_URL}weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const data = await res.json();
        displayCurrentWeather(data);
        fetchForecast(lat, lon);
        updateFavoriteButton();
    } catch (error) {
        showNotification("Error fetching weather");
    } finally {
        hideLoading();
    }
}

// Show loading
function showLoading() {
    loadingEl.classList.remove("hidden");
}

// Hide loading
function hideLoading() {
    loadingEl.classList.add("hidden");
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement("div");
    notification.className = "notification";
    notification.textContent = message;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        document.body.removeChild(notification);
    }, 3000);
}

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", init);