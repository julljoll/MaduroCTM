import { parseMapsUrlOrCoords } from "../lib/utils/parse-maps-url";

describe("QA Audit — Parser de Enlaces y Coordenadas de Google Maps / WhatsApp", () => {
  const LAT_ESPERADA = 9.9286;
  const LNG_ESPERADA = -69.6201;

  it("parsea coordenadas directas pegadas de chats de texto ('9.9286, -69.6201')", () => {
    const res = parseMapsUrlOrCoords("9.9286, -69.6201");
    expect(res).not.toBeNull();
    expect(res?.lat).toBeCloseTo(LAT_ESPERADA, 3);
    expect(res?.lng).toBeCloseTo(LNG_ESPERADA, 3);
    expect(res?.sourceType).toBe("coords");
  });

  it("parsea URL estándar de Google Maps con @lat,lng (@9.9286,-69.6201,15z)", () => {
    const url = "https://www.google.com/maps/@9.9286,-69.6201,15z";
    const res = parseMapsUrlOrCoords(url);
    expect(res).not.toBeNull();
    expect(res?.lat).toBeCloseTo(LAT_ESPERADA, 3);
    expect(res?.lng).toBeCloseTo(LNG_ESPERADA, 3);
    expect(res?.sourceType).toBe("google_maps");
  });

  it("parsea enlace con parámetro ?q= (https://maps.google.com/?q=9.9286,-69.6201)", () => {
    const url = "https://maps.google.com/?q=9.9286,-69.6201";
    const res = parseMapsUrlOrCoords(url);
    expect(res).not.toBeNull();
    expect(res?.lat).toBeCloseTo(LAT_ESPERADA, 3);
    expect(res?.lng).toBeCloseTo(LNG_ESPERADA, 3);
  });

  it("parsea formato geo:9.9286,-69.6201 de dispositivos Android", () => {
    const res = parseMapsUrlOrCoords("geo:9.9286,-69.6201");
    expect(res).not.toBeNull();
    expect(res?.lat).toBeCloseTo(LAT_ESPERADA, 3);
    expect(res?.sourceType).toBe("geo_uri");
  });

  it("retorna null de forma segura ante cadenas no válidas o vacías", () => {
    expect(parseMapsUrlOrCoords("")).toBeNull();
    expect(parseMapsUrlOrCoords("texto sin coordenadas")).toBeNull();
    expect(parseMapsUrlOrCoords("https://google.com")).toBeNull();
  });
});
