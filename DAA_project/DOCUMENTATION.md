# Dining Allergy Awareness (DAA) — Feature Documentation

Allergy-aware restaurant discovery for **Rochester, New York**, built on the existing MERN prototype in `DAA_project/`.

## Quick start

### Backend

```bash
cd DAA_project/backend
cp .env.example .env   # edit JWT_SECRET and MONGO_URI
npm install
npm start              # http://localhost:5001
```

### Frontend

```bash
cd DAA_project/Frontend
cp .env.example .env   # optional overrides
npm install
npm start              # http://localhost:3000 (proxies /api → backend)
```

Run **both** for backend restaurant/menu APIs and auth. The map and allergy analysis work with mock data if the backend is offline.

---

## New features

### 1. Interactive restaurant map (Leaflet + OpenStreetMap)

- **Location:** `Frontend/src/components/map/RestaurantMap.jsx`
- Rochester-centered map with clickable markers
- Selected marker shows `MapRestaurantPanel` (name, address, cuisine, rating, allergy score, hours, directions)
- **Directions:** OpenStreetMap links via `utils/geo.js` (no API key)
- **Responsive:** Full-width map, list, or split view (`ViewModeToggle`)

### 2. Restaurant & menu data integration

| Layer | File | Behavior |
|--------|------|----------|
| API client | `services/apiClient.js` | Shared `fetch`, JWT-ready, `ApiError` |
| Restaurants | `services/restaurantService.js` | Backend → Overpass → mock fallback |
| Places (OSM) | `services/placesService.js` | Overpass API for Rochester venues |
| Menus | `services/menuService.js` | `GET /api/restaurants/:id/menu` + local fallback |
| Backend seed | `backend/data/restaurants.js` | `GET /api/restaurants`, menu routes |

**Data source priority** (`REACT_APP_RESTAURANT_DATA_SOURCE=auto`):

1. Express `/api/restaurants`
2. OpenStreetMap Overpass (free, no key)
3. Enriched mock data in `data/mockRestaurants.js`

**Optional keys** (see `.env.example`): Yelp, Spoonacular — wire through a future backend proxy to avoid exposing secrets.

### 3. Allergy-aware menu analysis

- **Engine:** `utils/allergyAnalysis.js`
- Compares user `allergies` (from `AuthContext`) to menu `allergens` and `ingredients`
- Categories: **Safe**, **Potential Risk**, **Unsafe**
- Highlights matching ingredients; shows warnings and **confidence** (`ConfidenceBadge`: verified / partial / low)
- Used on `MenuPage` and `MenuItemCard`

### 4. Apple Maps–style discovery UI

- **Map-first** `/restaurants`: full-viewport immersive map (no footer)
- **Floating glass search** with cuisine, allergy score, and accommodation filters
- **Bottom sheet** (drag to peek → expanded → full) with restaurant details + inline menu analysis
- **Horizontal card carousel** synced with map markers and selection
- **Dark / light map** tiles, marker clustering, user location, directions
- Animated cards, filter drawer, data-source indicator
- `DashboardPage`: personalized recommendations when allergies are set

### 5. Backend preparation

**Implemented today:**

- `GET /api/restaurants`
- `GET /api/restaurants/:id`
- `GET /api/restaurants/:id/menu`

**Future MERN steps:**

1. Add Mongoose `Restaurant` and `MenuItem` models; replace `backend/data/restaurants.js` seed reads
2. Move Yelp / Google Places / Spoonacular calls to Express routes (hide API keys)
3. Attach `auth` middleware and store per-user allergy profiles via `PATCH /api/users/me`
4. Point `REACT_APP_API_BASE_URL` at production API host

---

## Environment variables

### Frontend (`Frontend/.env`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `REACT_APP_API_BASE_URL` | (empty → proxy) | Production API origin |
| `REACT_APP_RESTAURANT_DATA_SOURCE` | `auto` | `auto`, `backend`, `overpass`, `mock` |
| `REACT_APP_MAP_CENTER_LAT/LNG` | Rochester | Map center |
| `REACT_APP_SPOONACULAR_API_KEY` | — | Optional menu enrichment |

### Backend (`backend/.env`)

| Variable | Purpose |
|----------|---------|
| `PORT` | Server port (5001) |
| `MONGO_URI` | MongoDB for users |
| `JWT_SECRET` | Auth tokens |

---

## Project structure (new files)

```
Frontend/src/
  config/env.js
  services/
    apiClient.js
    restaurantService.js
    menuService.js
    placesService.js
  hooks/
    useRestaurants.js
    useGeolocation.js
  utils/
    allergyAnalysis.js
    geo.js
  components/map/
    RestaurantMap.jsx
    MapRestaurantPanel.jsx
backend/
  data/restaurants.js
```

---

## Auth note

Login now syncs `user.allergies` from the API into local storage so menu personalization works after sign-in.

---

## Testing

```bash
cd DAA_project/Frontend && npm test -- --watchAll=false
cd DAA_project/backend && npm test
```

Manual checks:

1. Open `/restaurants` — switch list / map / split
2. Click markers — panel and directions
3. Register with allergies — open a menu — verify Safe / Unsafe labels and ingredient highlights
4. Stop backend — confirm mock fallback still loads

---

## Long-term vision

This structure supports a trustworthy platform: transparent ingredient data, confidence when information is incomplete, map-based discovery in Rochester, and a clear path to production APIs and MongoDB-backed menus without rewriting the UI layer.
