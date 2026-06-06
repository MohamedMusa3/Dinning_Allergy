/**
 * Centralized environment configuration.
 * CRA exposes only REACT_APP_* variables to the client bundle.
 */
const env = {
  apiBaseUrl: process.env.REACT_APP_API_BASE_URL || '',
  useBackendRestaurants: process.env.REACT_APP_USE_BACKEND_RESTAURANTS !== 'false',
  dataSource: process.env.REACT_APP_RESTAURANT_DATA_SOURCE || 'auto', // auto | backend | overpass | mock
  yelpApiKey: process.env.REACT_APP_YELP_API_KEY || '',
  spoonacularApiKey: process.env.REACT_APP_SPOONACULAR_API_KEY || '',
  mapDefaultCenter: {
    lat: parseFloat(process.env.REACT_APP_MAP_CENTER_LAT || '43.1566'),
    lng: parseFloat(process.env.REACT_APP_MAP_CENTER_LNG || '-77.6088'),
  },
  mapDefaultZoom: parseInt(process.env.REACT_APP_MAP_DEFAULT_ZOOM || '13', 10),
  cityName: process.env.REACT_APP_CITY_NAME || 'Rochester, NY',
};

export default env;
