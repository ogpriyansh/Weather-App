# Monsoon — India Weather

A responsive, multi-page weather app for locations across India.

## Run it
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Start a local server (recommended): install/use the VS Code Live Server extension, then open `index.html` with Live Server.
4. Internet access is required for Google Fonts, geocoding and forecast data.

You can also deploy the folder to GitHub Pages, Netlify or another static host.

## Pages
- `index.html`: current conditions, weather details, sunrise/sunset, hourly outlook and location search.
- `forecast.html`: 24-hour and 7-day forecast.
- `places.html`: saved favourite locations.
- `settings.html`: units, theme and local data controls.

## Data sources
- Open-Meteo Forecast API: https://open-meteo.com/en/docs
- Open-Meteo Geocoding API: https://open-meteo.com/en/docs/geocoding-api

No API key is required for standard non-commercial use under Open-Meteo's applicable terms. Review the provider's current terms and attribution requirements before commercial deployment.

## What's new in this version
- Four themes (Midnight, Daylight, Monsoon, Marigold) plus Auto, which follows your device, and six accent colours.
- Live weather atmosphere: animated rain, lightning flashes and stars that match current conditions (can be turned off in Settings; respects reduced-motion).
- Smart insight chip (umbrella, heat, UV and storm tips), sun-position arc, UV index, rain chance, wind compass direction.
- Temperature trend chart, animated 7-day range bars, live temperatures on saved places.
- Quick °C/°F switch in the top bar, `/` to focus search, arrow-key navigation in search results.
- Mobile bottom tab bar, loading skeletons, toasts, 10-minute weather cache for instant page switches.

## Notes
- Search is restricted to geocoding results with country code IN. Coverage depends on the provider's geocoding database; not every hamlet or informal locality will have an exact result. If a village is missing, try its PIN-code-area town, nearby settlement, or district.
- The browser's location feature requires user permission and a secure context (HTTPS or localhost).
- Weather is model-based and should not replace official IMD warnings or emergency guidance.
- This is a static frontend; saved places and preferences are stored in the current browser only.

## v4 upgrade
- `enhance.css` / `enhance.js`: animated aurora background, glass panels with cursor spotlight, 3D hero tilt, scroll progress bar, scroll reveals, button ripples, smooth page-to-page transitions.
- Fixes: temperature no longer restarts from 0 on unit switch, stale search responses are ignored, favicon added, search results marked up as a listbox.
