# Project memory

## Product intent & audience

- **DailySky** — a professional, fully functional weather app (not a mockup).
- Audience expects premium quality: real-time conditions, 5-day forecast, city search worldwide, geolocation detection.
- All data must come from live Open-Meteo API (geocoding + forecast, no API key); hardcoded/fake weather data is explicitly forbidden.

## Brand personality & voice

- Premium, minimalist, polished — modern SaaS-quality feel, not cookie-cutter.
- Friendly, helpful error copy (invalid cities, connection problems, denied geolocation permission).

## Visual design & UX direction

- Dark navy background with blue/sky-blue accent glows; light/dark mode toggle (preference persisted in browser).
- Clean typography, smooth animations, polished card-based layout.
- Condition-specific weather icons that also vary by day/night.
- Loading spinners, error states with retry, empty states.
- Mobile Safari optimizations: safe-area viewport, no zoom-on-focus, app-like home-screen appearance; fully responsive across phone/tablet/desktop.

## Decisions, constraints & rationale

- Vite + React + Tailwind + lucide-react only (per `.bolt/prompt` global instructions); no extra UI/icon packages.
- API layer separated from components; hooks for theme and unit preferences; modular component structure (`@/` alias).
- Features implemented: city search with type-ahead suggestions (2+ chars, country/region shown), "Use my location" button, hero card (temp, description, feels-like, humidity, wind + compass direction, visibility, local city date/time), refresh button, 5-day forecast (weekday, icon, high/low), °C/°F toggle, theme toggle — both preferences remembered between visits.
- Skipped Supabase persistence (no credentials in environment; app is fully client-side, no DB needed).
- Verified live: Open-Meteo search/forecast endpoints return real data; unknown city triggers friendly not-found error. Build and typecheck pass clean.

## Open questions & assumptions

- Units and theme persisted in localStorage — confirm if cross-device sync is ever desired.
- Forecast shows 5 days though API returns 6 — confirm 5 is the desired cap.
- No offline/ caching strategy yet; every view requires a live connection.