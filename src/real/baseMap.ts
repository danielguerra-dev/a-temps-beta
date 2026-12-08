import L from 'leaflet';
// Shared by the itinerary and point picker; no additional mapping provider.
export function baseMap() {
  return L.tileLayer('https://geoserveis.icgc.cat/servei/catalunya/mapa-base/wmts/topografic/MON3857NW/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© <a href="https://www.icgc.cat/">ICGC</a> CC BY · © OpenStreetMap contributors', keepBuffer: 1,
  });
}
