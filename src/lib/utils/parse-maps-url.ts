/**
 * Utilidad para extraer coordenadas (latitud y longitud) a partir de URLs
 * de Google Maps, Apple Maps, enlaces compartidos de WhatsApp o texto con coordenadas directas.
 */

export interface ParsedLocation {
  lat: number;
  lng: number;
  formatted: string;
  sourceType: "coords" | "google_maps" | "apple_maps" | "geo_uri";
}

export function parseMapsUrlOrCoords(input: string): ParsedLocation | null {
  if (!input || typeof input !== "string") return null;
  const text = input.trim();

  // 1. Patrón de coordenadas directas: "9.9286, -69.6201" o "9.9286 -69.6201" o "(9.9286, -69.6201)"
  const directCoordsRegex = /^[^\d-]*(-?\d{1,2}\.\d+)[,\s]+(-?\d{1,3}\.\d+)[^\d]*$/;
  const directMatch = text.match(directCoordsRegex);
  if (directMatch) {
    const lat = parseFloat(directMatch[1]);
    const lng = parseFloat(directMatch[2]);
    if (isValidLat(lat) && isValidLng(lng)) {
      return {
        lat,
        lng,
        formatted: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        sourceType: "coords",
      };
    }
  }

  // 2. Patrón @lat,lng en URLs de Google Maps (ej: https://www.google.com/maps/@9.9286,-69.6201,15z)
  const atMatch = text.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (isValidLat(lat) && isValidLng(lng)) {
      return {
        lat,
        lng,
        formatted: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        sourceType: "google_maps",
      };
    }
  }

  // 3. Patrón ?q=lat,lng o &q=lat,lng o ?query=lat,lng
  const qMatch = text.match(/[?&](?:q|query|ll|loc|center|daddr)=(-?\d{1,2}\.\d+)[,+%20\s]+(-?\d{1,3}\.\d+)/i);
  if (qMatch) {
    const lat = parseFloat(qMatch[1]);
    const lng = parseFloat(qMatch[2]);
    if (isValidLat(lat) && isValidLng(lng)) {
      return {
        lat,
        lng,
        formatted: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        sourceType: text.includes("apple.com") ? "apple_maps" : "google_maps",
      };
    }
  }

  // 4. Patrón en rutas/direcciones: /dir//lat,lng o /place/.../lat,lng
  const pathMatch = text.match(/\/(?:dir|place)\/[^/]*\/(-?\d{1,2}\.\d+)[,+%20\s]+(-?\d{1,3}\.\d+)/i);
  if (pathMatch) {
    const lat = parseFloat(pathMatch[1]);
    const lng = parseFloat(pathMatch[2]);
    if (isValidLat(lat) && isValidLng(lng)) {
      return {
        lat,
        lng,
        formatted: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        sourceType: "google_maps",
      };
    }
  }

  // 5. Patrón geo:lat,lng
  const geoMatch = text.match(/geo:(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/i);
  if (geoMatch) {
    const lat = parseFloat(geoMatch[1]);
    const lng = parseFloat(geoMatch[2]);
    if (isValidLat(lat) && isValidLng(lng)) {
      return {
        lat,
        lng,
        formatted: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        sourceType: "geo_uri",
      };
    }
  }

  // 6. Extracción genérica de cualquier par de coordenadas dentro de cualquier texto o URL
  const genericMatch = text.match(/(-?\d{1,2}\.\d{3,})[,\s]+(-?\d{1,3}\.\d{3,})/);
  if (genericMatch) {
    const lat = parseFloat(genericMatch[1]);
    const lng = parseFloat(genericMatch[2]);
    if (isValidLat(lat) && isValidLng(lng)) {
      return {
        lat,
        lng,
        formatted: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        sourceType: "google_maps",
      };
    }
  }

  return null;
}

function isValidLat(lat: number): boolean {
  return !isNaN(lat) && lat >= -90 && lat <= 90;
}

function isValidLng(lng: number): boolean {
  return !isNaN(lng) && lng >= -180 && lng <= 180;
}
