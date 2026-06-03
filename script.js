/**
 * SkyCast - Professional Weather Application
 * 
 * IMPORTANT: To use this application, you must replace the API_KEY below
 * with your own key from OpenWeatherMap (https://openweathermap.org/).
 */

const API_KEY = '6e95ea94d7baf1cb1d1dce28c6a6501f'; // Replace this!
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const locationBtn = document.getElementById('location-btn');
const unitToggle = document.getElementById('unit-checkbox');
const dashboard = document.getElementById('dashboard');
const loading = document.getElementById('loading');
const errorMsg = document.getElementById('error-msg');
const errorText = document.getElementById('error-text');
const historyList = document.getElementById('history-list');

// State
let currentUnit = 'metric'; // 'metric' for Celsius, 'imperial' for Fahrenheit
let searchHistory = JSON.parse(localStorage.getItem('weatherSearchHistory')) || [];

// Initialize
function init() {
    unitToggle.checked = false; // Default to Celsius (unchecked)
    
    // Add event listeners
    searchForm.addEventListener('submit', handleSearch);
    locationBtn.addEventListener('click', getCurrentLocation);
    unitToggle.addEventListener('change', toggleUnit);
    
    renderHistory();
    
    // Load last searched city or default to London
    if (searchHistory.length > 0) {
        fetchWeatherData(searchHistory[0]);
    } else {
        fetchWeatherData('London');
    }
}

// --- API Calls ---

async function fetchWeatherData(city) {
    if (API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') {
        showError('Please set your OpenWeatherMap API key in script.js');
        return;
    }

    showLoading();
    
    try {
        // Fetch Current Weather
        const currentRes = await fetch(`${BASE_URL}/weather?q=${city}&units=${currentUnit}&appid=${API_KEY}`);
        
        if (!currentRes.ok) {
            throw new Error('City not found');
        }
        
        const currentData = await currentRes.json();
        
        // Fetch Forecast (using coordinates from current data)
        const { lat, lon } = currentData.coord;
        const forecastRes = await fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`);
        const forecastData = await forecastRes.json();
        
        updateUI(currentData, forecastData);
        addToHistory(currentData.name);
        
    } catch (err) {
        showError(err.message);
    }
}

async function fetchWeatherByCoords(lat, lon) {
    if (API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') {
        showError('Please set your OpenWeatherMap API key in script.js');
        return;
    }

    showLoading();
    
    try {
        const currentRes = await fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`);
        if (!currentRes.ok) throw new Error('Location not found');
        const currentData = await currentRes.json();
        
        const forecastRes = await fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`);
        const forecastData = await forecastRes.json();
        
        updateUI(currentData, forecastData);
        addToHistory(currentData.name);
        
    } catch (err) {
        showError('Failed to fetch location data');
    }
}

// --- UI Updates ---

function updateUI(current, forecast) {
    // Hide loading/error, show dashboard
    loading.classList.add('hidden');
    errorMsg.classList.add('hidden');
    dashboard.classList.remove('hidden');
    
    // Update Dynamic Background
    updateBackground(current.weather[0].main, current.sys.sunrise, current.sys.sunset, current.dt);
    
    // 1. Current Weather
    document.getElementById('city-name').textContent = current.name;
    document.getElementById('country-badge').textContent = current.sys.country;
    
    const dateOpts = { weekday: 'long', day: 'numeric', month: 'short' };
    document.getElementById('current-date').textContent = new Date(current.dt * 1000).toLocaleDateString('en-US', dateOpts);
    
    document.getElementById('current-temp').textContent = Math.round(current.main.temp);
    document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${current.weather[0].icon}@4x.png`;
    document.getElementById('weather-condition').textContent = current.weather[0].description;
    document.getElementById('feels-like').textContent = Math.round(current.main.feels_like);
    
    // Update temp units in UI
    const unitSymbol = currentUnit === 'metric' ? '°C' : '°F';
    document.querySelectorAll('.temp-unit').forEach(el => el.textContent = unitSymbol);
    
    // 2. Weather Details
    document.getElementById('humidity').textContent = current.main.humidity;
    
    // Wind (m/s for metric, mph for imperial)
    document.getElementById('wind-speed').textContent = current.wind.speed.toFixed(1);
    document.getElementById('wind-unit').textContent = currentUnit === 'metric' ? 'm/s' : 'mph';
    
    document.getElementById('pressure').textContent = current.main.pressure;
    document.getElementById('visibility').textContent = (current.visibility / 1000).toFixed(1);
    
    // Time formatting for sunrise/sunset
    const timeOpts = { hour: '2-digit', minute: '2-digit' };
    document.getElementById('sunrise-time').textContent = new Date(current.sys.sunrise * 1000).toLocaleTimeString([], timeOpts);
    document.getElementById('sunset-time').textContent = new Date(current.sys.sunset * 1000).toLocaleTimeString([], timeOpts);

    // 3. 5-Day Forecast
    renderForecast(forecast.list);
    
    // Trigger fade animations
    const fades = document.querySelectorAll('.fade-in');
    fades.forEach(el => {
        el.style.animation = 'none';
        el.offsetHeight; /* trigger reflow */
        el.style.animation = null; 
    });
}

function renderForecast(list) {
    const container = document.getElementById('forecast-container');
    container.innerHTML = '';
    
    // OpenWeatherMap forecast returns data every 3 hours (8 items per day)
    // Filter to get one reading per day (e.g., around noon)
    const dailyData = list.filter(item => item.dt_txt.includes('12:00:00'));
    
    // If it's late in the day, 12:00 might not exist for today, so we just take the first 5 unique days
    let daysAdded = 0;
    
    dailyData.slice(0, 5).forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const icon = day.weather[0].icon;
        const temp = Math.round(day.main.temp);
        
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <div class="day">${dayName}</div>
            <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="Icon">
            <div class="f-temp">${temp}&deg;</div>
        `;
        container.appendChild(card);
    });
}

function updateBackground(condition, sunrise, sunset, currentDt) {
    const body = document.body;
    body.className = ''; // reset
    
    const isNight = currentDt < sunrise || currentDt > sunset;
    const cond = condition.toLowerCase();
    
    if (cond === 'clear') {
        body.classList.add(isNight ? 'bg-clear-night' : 'bg-clear-day');
    } else if (cond === 'clouds') {
        body.classList.add('bg-clouds');
    } else if (cond === 'rain' || cond === 'drizzle') {
        body.classList.add('bg-rain');
    } else if (cond === 'snow') {
        body.classList.add('bg-snow');
    } else if (cond === 'thunderstorm') {
        body.classList.add('bg-thunderstorm');
    } else {
        body.classList.add('bg-fog'); // default fallback for mist, haze, fog, etc.
    }
}

// --- History & Storage ---

function addToHistory(city) {
    // Remove if exists to push to front
    searchHistory = searchHistory.filter(item => item.toLowerCase() !== city.toLowerCase());
    searchHistory.unshift(city);
    
    // Keep only last 5
    if (searchHistory.length > 5) searchHistory.pop();
    
    localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    
    searchHistory.forEach(city => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.innerHTML = `<span>${city}</span> <i class="fas fa-trash-alt delete-history"></i>`;
        
        // Click on city name to search
        li.querySelector('span').addEventListener('click', () => fetchWeatherData(city));
        
        // Click on trash to delete
        li.querySelector('.delete-history').addEventListener('click', (e) => {
            e.stopPropagation(); // prevent search
            searchHistory = searchHistory.filter(c => c !== city);
            localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
            renderHistory();
        });
        
        historyList.appendChild(li);
    });
}

// --- Handlers ---

function handleSearch(e) {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherData(city);
        cityInput.value = '';
        cityInput.blur();
    }
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            (position) => {
                fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
            },
            (err) => {
                showError('Geolocation access denied or failed.');
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
}

function toggleUnit() {
    currentUnit = unitToggle.checked ? 'imperial' : 'metric';
    const currentCity = document.getElementById('city-name').textContent;
    if (currentCity) {
        fetchWeatherData(currentCity);
    }
}

function showLoading() {
    dashboard.classList.add('hidden');
    errorMsg.classList.add('hidden');
    loading.classList.remove('hidden');
}

function showError(msg) {
    loading.classList.add('hidden');
    dashboard.classList.add('hidden');
    errorText.textContent = msg;
    errorMsg.classList.remove('hidden');
}

// Run app
init();
