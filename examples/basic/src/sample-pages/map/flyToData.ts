export const CITIES = [
  { id: 'tokyo', label: 'Tokyo', latitude: 35.6762, longitude: 139.6503, icon: 'tokyo.png' },
  { id: 'honolulu', label: 'Honolulu', latitude: 21.3099, longitude: -157.8581, icon: 'honolulu.png' },
  { id: 'new-york', label: 'New York', latitude: 40.7128, longitude: -74.006, icon: 'newyork.png' },
  { id: 'london', label: 'London', latitude: 51.5074, longitude: -0.1278, icon: 'london.png' },
  { id: 'sydney', label: 'Sydney', latitude: -33.9506, longitude: 151.1815, icon: 'sydney.png' },
] as const;

export const CONNECTIONS = [
  { id: 'honolulu-to-new-york', from: 'honolulu', to: 'new-york', color: 'rgba(0, 255, 0, 0.7)' },
  { id: 'honolulu-to-sydney', from: 'honolulu', to: 'sydney', color: 'rgba(179, 0, 0, 0.7)' },
  { id: 'tokyo-to-london', from: 'tokyo', to: 'london', color: 'rgba(255, 0, 255, 0.7)' },
  { id: 'tokyo-to-new-york', from: 'tokyo', to: 'new-york', color: 'rgba(0, 0, 255, 0.7)' },
  { id: 'tokyo-to-honolulu', from: 'tokyo', to: 'honolulu', color: 'rgba(255, 89, 31, 0.7)' },
  { id: 'london-to-new-york', from: 'london', to: 'new-york', color: 'rgba(191, 0, 0, 0.7)' },
  { id: 'london-to-sydney', from: 'london', to: 'sydney', color: 'rgba(255, 0, 255, 0.7)' },
] as const;
