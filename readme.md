# SkyCast - Professional Weather Web Application

## Project Overview
SkyCast is a modern, responsive weather web application built using HTML, CSS, and Vanilla JavaScript. It leverages the OpenWeatherMap API to deliver precise real-time weather data and 5-day forecasts. The UI boasts a beautiful glassmorphism design that dynamically changes its background based on the current weather condition and the time of day (day/night).

## API Setup Instructions
To run this application, you must provide your own free OpenWeatherMap API key.

1. Go to [OpenWeatherMap](https://openweathermap.org/) and create a free account.
2. Navigate to your profile and generate an API key.
3. Open the `script.js` file in this project.
4. Locate the constant `API_KEY` at the very top of the file:
   ```javascript
   const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY'; // Replace this!
   ```
5. Replace `'YOUR_OPENWEATHERMAP_API_KEY'` with your actual API key string.
6. Save the file and reload your browser!

## Features
- **Real-Time Data**: Get accurate, up-to-date weather metrics including Temperature, Feels Like, Humidity, Wind Speed, Pressure, Visibility, Sunrise, and Sunset.
- **5-Day Forecast**: View a concise 5-day weather outlook right on the dashboard.
- **Geolocation Support**: Instantly fetch local weather by clicking the location button (requires browser location permissions).
- **Search History**: Saves your 5 most recent successful city searches in Local Storage for quick access. You can also delete items from your history.
- **Unit Toggle**: Seamlessly switch between Celsius (°C) and Fahrenheit (°F) with an animated custom toggle switch.
- **Dynamic UI**: The app's background automatically updates to match the current weather conditions (e.g., Clear Sky, Rain, Snow, Clouds) and checks if it's day or night.
- **Error Handling**: Graceful loading spinners and error messages for invalid city names or network issues.
- **Responsive & Modern Design**: Clean glassmorphism layout that looks fantastic on desktop, tablet, and mobile displays.

## Screenshots
*(Save your screenshots in the `screenshots/` directory and link them here)*

### Dashboard View (Day)
![Dashboard Day Placeholder](https://via.placeholder.com/800x450/3b82f6/ffffff?text=Dashboard+(Clear+Day))

### Dashboard View (Night)
![Dashboard Night Placeholder](https://via.placeholder.com/800x450/0f2027/ffffff?text=Dashboard+(Clear+Night))

## Future Improvements
- **Interactive Maps**: Integrate a library like Leaflet.js to show a weather radar map of the searched location.
- **Hourly Forecast**: Add a scrollable timeline to show hour-by-hour temperature and precipitation changes.
- **Weather Alerts**: Display extreme weather warnings/alerts fetched from the API.
- **Progressive Web App (PWA)**: Implement a service worker to cache assets for faster loading and allow installation on mobile devices.
