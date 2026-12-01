
// ======================================
// SKYWEATHER - WEATHER REPORT
// ======================================

const API_KEY = "1590bbcfc9da3b6fc73bd7dd7d110731";

const WEATHER_URL =
    "https://api.openweathermap.org/data/2.5/weather";

const GEO_URL =
    "https://geocoding-api.open-meteo.com/v1/search";

let currentUnit = "metric";
let lastLocation = null;
let debounceTimer;


// HTML elements
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const suggestions = document.getElementById("suggestions");
const message = document.getElementById("message");


// ======================================
// MESSAGE
// ======================================

function showMessage(text, color = "red") {
    message.textContent = text;
    message.style.color = color;
}


// ======================================
// LOCATION TYPE
// ======================================

function getLocationType(place) {
    const code = (place.feature_code || "").toUpperCase();

    if (code.startsWith("ADM1")) return "State";
    if (code.startsWith("ADM2")) return "District";
    if (code.startsWith("ADM3")) return "Subdistrict";
    if (code.startsWith("ADM4")) return "Mandal / Locality";

    if (["PPLC", "PPLA", "PPLA2", "PPLA3", "PPLA4"].includes(code)) {
        return "City";
    }

    if (code.startsWith("PPL")) return "Village / Town";

    return "Location";
}


// ======================================
// SEARCH LOCATION SUGGESTIONS
// ======================================

cityInput.addEventListener("input", function () {

    const query = this.value.trim();

    clearTimeout(debounceTimer);

    if (query.length < 2) {
        suggestions.innerHTML = "";
        suggestions.classList.remove("show");
        return;
    }

    debounceTimer = setTimeout(() => {
        searchLocations(query);
    }, 400);
});


async function searchLocations(query) {

    try {

        const params = new URLSearchParams({
            name: query,
            count: 10,
            language: "en",
            format: "json"
        });

        const response = await fetch(`${GEO_URL}?${params}`);

        if (!response.ok) {
            throw new Error("Unable to search locations.");
        }

        const data = await response.json();

        displaySuggestions(data.results || []);

    } catch (error) {

        suggestions.innerHTML = "";
        suggestions.classList.remove("show");

        console.error(error);
    }
}


// ======================================
// DISPLAY SUGGESTIONS
// ======================================

function displaySuggestions(places) {

    suggestions.innerHTML = "";

    if (places.length === 0) {
        suggestions.innerHTML =
            `<div class="suggestion-item">No matching locations found</div>`;

        suggestions.classList.add("show");
        return;
    }

    places.forEach(place => {

        const item = document.createElement("button");

        item.type = "button";
        item.className = "suggestion-item";

        const locationType = getLocationType(place);

        const address = [
            place.admin2,
            place.admin1,
            place.country
        ].filter(Boolean).join(", ");

        const info = document.createElement("div");
        info.className = "suggestion-info";

        const name = document.createElement("span");
        name.className = "suggestion-name";
        name.textContent = place.name;

        const location = document.createElement("span");
        location.className = "suggestion-address";
        location.textContent = address || place.country || "";

        const type = document.createElement("span");
        type.className = "suggestion-type";
        type.textContent = locationType;

        info.appendChild(name);
        info.appendChild(location);

        item.appendChild(info);
        item.appendChild(type);

        item.addEventListener("click", () => {

            cityInput.value = place.name;

            suggestions.innerHTML = "";
            suggestions.classList.remove("show");

            lastLocation = {
                name: place.name,
                latitude: place.latitude,
                longitude: place.longitude
            };

            getWeatherByCoordinates(
                place.latitude,
                place.longitude,
                place.name
            );
        });

        suggestions.appendChild(item);
    });

    suggestions.classList.add("show");
}


// ======================================
// WEATHER BY COORDINATES
// ======================================

async function getWeatherByCoordinates(lat, lon, locationName) {

    if (!API_KEY || API_KEY === "YOUR_OPENWEATHER_API_KEY") {
        showMessage("Please add your OpenWeather API key.");
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Loading...";

    showMessage("Getting weather information...", "#705ee0");

    try {

        const params = new URLSearchParams({
            lat: lat,
            lon: lon,
            appid: API_KEY,
            units: currentUnit
        });

        const response = await fetch(`${WEATHER_URL}?${params}`);

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error("Invalid API key. Check your API key.");
            }

            throw new Error("Unable to fetch weather information.");
        }

        const data = await response.json();

        displayWeather(data);

        lastLocation = {
            name: locationName,
            latitude: lat,
            longitude: lon
        };

        saveRecentCity(locationName);

        showMessage("Weather loaded successfully!", "green");

    } catch (error) {

        showMessage(error.message);

    } finally {

        searchButton.disabled = false;
        searchButton.textContent = "Search";
    }
}


// ======================================
// SEARCH WITHOUT SELECTING SUGGESTION
// ======================================

async function searchAndGetWeather(query) {

    showMessage("Searching for location...", "#705ee0");

    try {

        const params = new URLSearchParams({
            name: query,
            count: 1,
            language: "en",
            format: "json"
        });

        const response = await fetch(`${GEO_URL}?${params}`);

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("Location not found. Try another name.");
        }

        const place = data.results[0];

        cityInput.value = place.name;

        await getWeatherByCoordinates(
            place.latitude,
            place.longitude,
            place.name
        );

    } catch (error) {

        showMessage(error.message);
    }
}


// ======================================
// FORM SUBMIT
// ======================================

searchForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const query = cityInput.value.trim();

    if (query.length < 2) {
        showMessage("Please enter a valid location.");
        return;
    }

    suggestions.classList.remove("show");

    searchAndGetWeather(query);
});


// ======================================
// WEATHER ICON
// ======================================

function getWeatherIcon(condition) {

    const weather = condition.toLowerCase();

    if (weather.includes("cloud")) return "☁️";
    if (weather.includes("rain")) return "🌧️";
    if (weather.includes("clear")) return "☀️";
    if (weather.includes("snow")) return "❄️";
    if (weather.includes("thunder")) return "⛈️";
    if (weather.includes("mist") || weather.includes("fog")) {
        return "🌫️";
    }

    return "🌤️";
}


// ======================================
// FORMAT TIME
// ======================================

function formatTime(timestamp, timezone) {

    const date = new Date((timestamp + timezone) * 1000);

    return date.toLocaleTimeString("en-US", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit"
    });
}


// ======================================
// DISPLAY WEATHER
// ======================================

function displayWeather(data) {

    const unit = currentUnit === "metric" ? "C" : "F";
    const windUnit = currentUnit === "metric" ? "m/s" : "mph";

    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("date").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("weatherIcon").textContent =
        getWeatherIcon(data.weather[0].main);

    document.getElementById("temperature").textContent =
        `${Math.round(data.main.temp)}°${unit}`;

    document.getElementById("condition").textContent =
        data.weather[0].main;

    document.getElementById("feelsLike").textContent =
        `Feels like ${Math.round(data.main.feels_like)}°${unit}`;

    document.getElementById("description").textContent =
        data.weather[0].description;

    document.getElementById("tempMax").textContent =
        `${Math.round(data.main.temp_max)}°${unit}`;

    document.getElementById("tempMin").textContent =
        `${Math.round(data.main.temp_min)}°${unit}`;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("wind").textContent =
        `${data.wind.speed} ${windUnit}`;

    document.getElementById("pressure").textContent =
        `${data.main.pressure} hPa`;

    document.getElementById("visibility").textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

    document.getElementById("sunrise").textContent =
        formatTime(data.sys.sunrise, data.timezone);

    document.getElementById("sunset").textContent =
        formatTime(data.sys.sunset, data.timezone);

    document.getElementById("updatedAt").textContent =
        `Last updated: ${new Date().toLocaleTimeString()}`;
}


// ======================================
// CELSIUS / FAHRENHEIT
// ======================================

document.getElementById("unitToggle").addEventListener("click", function () {

    if (!lastLocation) return;

    currentUnit = currentUnit === "metric" ? "imperial" : "metric";

    this.textContent =
        currentUnit === "metric" ? "°C / °F" : "°F / °C";

    getWeatherByCoordinates(
        lastLocation.latitude,
        lastLocation.longitude,
        lastLocation.name
    );
});


// ======================================
// RECENT SEARCHES
// ======================================

function saveRecentCity(city) {

    let cities = JSON.parse(
        localStorage.getItem("recentCities") || "[]"
    );

    cities = [
        city,
        ...cities.filter(item =>
            item.toLowerCase() !== city.toLowerCase()
        )
    ].slice(0, 5);

    localStorage.setItem(
        "recentCities",
        JSON.stringify(cities)
    );

    displayRecentCities();
}


function displayRecentCities() {

    const recentList = document.getElementById("recentList");

    const cities = JSON.parse(
        localStorage.getItem("recentCities") || "[]"
    );

    recentList.innerHTML = "";

    if (cities.length === 0) {
        recentList.textContent = "No recent searches";
        return;
    }

    cities.forEach(city => {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = city;
        button.className = "recent-city";

        button.addEventListener("click", () => {
            searchAndGetWeather(city);
        });

        recentList.appendChild(button);
    });
}


// ======================================
// CURRENT LOCATION
// ======================================

document.getElementById("locationButton").addEventListener("click", function () {

    if (!navigator.geolocation) {
        showMessage("Your browser does not support location services.");
        return;
    }

    showMessage("Getting your location...", "#705ee0");

    navigator.geolocation.getCurrentPosition(

        async function (position) {

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            await getWeatherByCoordinates(
                lat,
                lon,
                "My Current Location"
            );
        },

        function (error) {

            if (error.code === 1) {
                showMessage("Please allow location permission.");
            } else {
                showMessage("Unable to access your location.");
            }
        }
    );
});


// ======================================
// CLOSE SUGGESTIONS WHEN CLICKING OUTSIDE
// ======================================

document.addEventListener("click", function (event) {

    if (!event.target.closest(".search-area")) {
        suggestions.classList.remove("show");
    }
});


// ======================================
// INITIALIZE WEBSITE
// ======================================

displayRecentCities();

searchAndGetWeather("Hyderabad");
