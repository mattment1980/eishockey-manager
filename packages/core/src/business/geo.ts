/**
 * Reisen (S-02b): Lage der Städte (Breite, Länge) für echte Entfernungen je Paarung; Einwohnerklasse eines Vereins. Blattdatei (nur Schema).
 * Neue Städte hier ergänzen; unbekannte Städte rechnen mit TRAVEL.DEFAULT_KM.
 */
import type { CityClass, Club } from '@ehm/schema';
export const CITY_COORDS: Record<string, [number, number]> = {
  Amberg: [49.44, 11.86], Augsburg: [48.37, 10.9], 'Bad Nauheim': [50.37, 8.75], 'Bad Tölz': [47.76, 11.56], Bamberg: [49.89, 10.89],
  Bayreuth: [49.94, 11.58], Bielefeld: [52.02, 8.53], 'Bietigheim-Bissingen': [48.95, 9.13], Bocholt: [51.84, 6.62], Bonn: [50.74, 7.1],
  Braunschweig: [52.27, 10.52], Bremen: [53.08, 8.8], Burghausen: [48.17, 12.83], Celle: [52.62, 10.08], Coburg: [50.26, 10.96],
  Cottbus: [51.76, 14.33], Crimmitschau: [50.82, 12.39], Deggendorf: [48.84, 12.96], Dingolfing: [48.63, 12.5], Duisburg: [51.43, 6.76],
  Emden: [53.37, 7.21], Erding: [48.31, 11.91], Erfurt: [50.98, 11.03], Essen: [51.46, 7.01], Flensburg: [54.79, 9.44],
  Freising: [48.4, 11.75], Füssen: [47.57, 10.7], 'Garmisch-Partenkirchen': [47.49, 11.1], Gotha: [50.95, 10.7], Greifswald: [54.1, 13.38],
  Göttingen: [51.54, 9.93], Gütersloh: [51.91, 8.38], Halle: [51.48, 11.97], Hamburg: [53.55, 9.99], Hamm: [51.68, 7.82],
  Hannover: [52.38, 9.73], Heilbronn: [49.14, 9.22], Herne: [51.54, 7.22], Kassel: [51.31, 9.48], Kaufbeuren: [47.88, 10.62],
  Kempten: [47.73, 10.31], Kiel: [54.32, 10.13], Krefeld: [51.33, 6.56], Landsberg: [48.05, 10.88], Landshut: [48.54, 12.15],
  Leverkusen: [51.03, 6.98], Lindau: [47.55, 9.68], Lindenberg: [47.6, 9.89], Ludwigshafen: [49.48, 8.44], Lübeck: [53.87, 10.69],
  Lüneburg: [53.25, 10.41], Memmingen: [47.99, 10.18], Minden: [52.29, 8.92], Mittenwald: [47.44, 11.26], 'Neu-Ulm': [48.39, 10.01],
  Neumünster: [54.07, 9.98], Neuss: [51.2, 6.69], Nürnberg: [49.45, 11.08], Oldenburg: [53.14, 8.21], Paderborn: [51.72, 8.75],
  Passau: [48.57, 13.43], Peißenberg: [47.8, 11.06], Pfaffenhofen: [48.53, 11.51], Ratingen: [51.3, 6.85], Ravensburg: [47.78, 9.61],
  Regensburg: [49.01, 12.1], Rosenheim: [47.86, 12.12], Rostock: [54.09, 12.1], Salzgitter: [52.15, 10.33], Schweinfurt: [50.05, 10.23],
  Schwerin: [53.63, 11.41], Selb: [50.17, 12.13], Soest: [51.57, 8.11], Sonthofen: [47.52, 10.28], Stralsund: [54.31, 13.09],
  Straubing: [48.88, 12.57], Stuttgart: [48.78, 9.18], Traunstein: [47.87, 12.64], Tübingen: [48.52, 9.06], Ulm: [48.4, 9.99],
  Waldkraiburg: [48.21, 12.4], Weiden: [49.68, 12.16], Weilheim: [47.84, 11.14], Weißwasser: [51.5, 14.64], Wilhelmshaven: [53.53, 8.11],
  Wolfenbüttel: [52.16, 10.53], München: [48.14, 11.58], Köln: [50.94, 6.96], Düsseldorf: [51.23, 6.78], Mannheim: [49.49, 8.47],
  Frankfurt: [50.11, 8.68], Berlin: [52.52, 13.4], Dresden: [51.05, 13.74], Leipzig: [51.34, 12.37], Iserlohn: [51.38, 7.7],
  Ingolstadt: [48.76, 11.43], Wolfsburg: [52.42, 10.79], Bremerhaven: [53.55, 8.58], Schwenningen: [48.06, 8.53],
};

const rad = (d: number) => (d * Math.PI) / 180;

/** Luftlinie in km zwischen zwei Städten (null = mindestens eine unbekannt) */
export function airKm(a: string, b: string): number | null {
  const p = CITY_COORDS[a], q = CITY_COORDS[b];
  if (!p || !q) return null;
  const dLat = rad(q[0] - p[0]), dLon = rad(q[1] - p[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(p[0])) * Math.cos(rad(q[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Einwohnerklasse; alte Spielstände ohne Angabe: geschätzt aus der Hallengröße */
export function cityClassOf(club: Pick<Club, 'location' | 'arena'>): CityClass {
  if (club.location?.cityClass) return club.location.cityClass;
  const cap = club.arena.capacity;
  return cap >= 10_000 ? 'A' : cap >= 7_000 ? 'B' : cap >= 4_500 ? 'C' : cap >= 3_000 ? 'D' : 'E';
}
