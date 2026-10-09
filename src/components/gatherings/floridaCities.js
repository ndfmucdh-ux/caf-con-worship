export const floridaCities = [
  { name: 'Kissimmee', lat: 28.2920, lng: -81.4076 },
  { name: 'Orlando', lat: 28.5384, lng: -81.3789 },
  { name: 'Saint Cloud', lat: 28.2489, lng: -81.2812 },
  { name: 'Celebration', lat: 28.3253, lng: -81.5334 },
  { name: 'Poinciana', lat: 28.1403, lng: -81.4584 },
  { name: 'Davenport', lat: 28.1614, lng: -81.6017 },
  { name: 'Clermont', lat: 28.5494, lng: -81.7729 },
  { name: 'Winter Garden', lat: 28.5653, lng: -81.5862 },
  { name: 'Winter Park', lat: 28.6000, lng: -81.3392 },
  { name: 'Sanford', lat: 28.8003, lng: -81.2731 },
];

export function nearestCity(lat, lng) {
  return floridaCities.reduce((best, c) => (Math.hypot(c.lat - lat, c.lng - lng) < Math.hypot(best.lat - lat, best.lng - lng) ? c : best)).name;
}