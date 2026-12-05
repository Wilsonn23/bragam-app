const DEFAULT_PRODUCTION_API_URL = 'https://bragam-app.vercel.app';

const getApiUrl = () => {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }

  return DEFAULT_PRODUCTION_API_URL;
};

export const API_URL = getApiUrl();

// Keep the existing exported name for callers in this app.
export const API_BASE_URL = API_URL;