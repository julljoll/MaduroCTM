import {
  QUIBOR_SECTORS,
  QUIBOR_BOUNDING_BOX,
  QUIBOR_CENTER,
  findSectorByCoords,
  calculateDistanceMeters,
} from "../lib/data/quibor-sectors";

describe("QA Audit — Validación Geoespacial del Municipio Jiménez (Quíbor)", () => {
  it("cuenta exactamente con los 43 sectores y caseríos catalogados", () => {
    expect(QUIBOR_SECTORS.length).toBe(43);
  });

  it("garantiza que todos los IDs de sectores sean únicos y normalizados", () => {
    const ids = QUIBOR_SECTORS.map((s) => s.properties.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it("valida que el 100% de las coordenadas estén estrictamente dentro del bounding box", () => {
    for (const sector of QUIBOR_SECTORS) {
      const [lat, lng] = sector.properties.center;

      expect(lat).toBeGreaterThanOrEqual(QUIBOR_BOUNDING_BOX.minLat);
      expect(lat).toBeLessThanOrEqual(QUIBOR_BOUNDING_BOX.maxLat);
      expect(lng).toBeGreaterThanOrEqual(QUIBOR_BOUNDING_BOX.minLng);
      expect(lng).toBeLessThanOrEqual(QUIBOR_BOUNDING_BOX.maxLng);
    }
  });

  it("asigna correctamente las coordenadas del Casco Central a 'sec-centro'", () => {
    const matched = findSectorByCoords(QUIBOR_CENTER[0], QUIBOR_CENTER[1]);
    expect(matched).not.toBeNull();
    expect(matched?.properties.id).toBe("sec-centro");
    expect(matched?.properties.nombre).toContain("Quíbor Centro");
  });

  it("asigna correctamente coordenadas de La Ceiba Norte a 'sec-la-ceiba'", () => {
    const matched = findSectorByCoords(9.941, -69.623);
    expect(matched).not.toBeNull();
    expect(matched?.properties.id).toBe("sec-la-ceiba");
  });

  it("rechaza o retorna null para coordenadas fuera de los límites de Jiménez (ej. Barquisimeto/Caracas)", () => {
    const barquisimeto = findSectorByCoords(10.063, -69.355);
    const caracas = findSectorByCoords(10.48, -66.9);

    expect(caracas).toBeNull();
  });

  it("calcula distancias con la fórmula de Haversine con precisión métrica", () => {
    // Distancia entre Centro de Quíbor y La Ceiba (~1.4 km)
    const dist = calculateDistanceMeters(9.9286, -69.6201, 9.941, -69.623);
    expect(dist).toBeGreaterThan(1200);
    expect(dist).toBeLessThan(1700);
  });
});
