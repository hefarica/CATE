/**
 * Catálogo editable de aproximación territorial. No es un mapa parcelario ni una
 * ruta tomada de un navegador: los municipios se anclan a su cabecera.
 * Fuente municipal: DANE / MinTIC, Datos Geográficos de los Municipios del
 * Valle del Cauca, Socrata iryd-wvq5, coordenadas DMS del dataset
 * https://www.datos.gov.co/Mapas-Nacionales/Datos-Geogr-ficos-De-Los-Municipios-de-Valle-del-C/iryd-wvq5
 * El catálogo norte-caucano se contrastó con GeoNames:
 * https://www.geonames.org/postal-codes/CO/09/departamento-del-cauca.html
 * Fuentes puntuales de ingenios: MapCarta/OSM (Manuelita), TopoNavi (INCAUCA,
 * Castilla); Riopaila, Mayagüez, Providencia, Pichichí y Carmelita son puntos
 * aproximados por municipio/rural, no geocercas oficiales de las fábricas.
 * Editar lat/lng aquí NO modifica los datos ya guardados de un workspace.
 */
export const MUNICIPIOS = [
  { id: "valle-palmira", nombre: "Palmira", departamento: "Valle del Cauca", lat: 3.517, lng: -76.300, ingeniosCercanos: ["MANUELITA", "MAYAGUEZ", "PROVIDENCIA"] },
  { id: "valle-candelaria", nombre: "Candelaria", departamento: "Valle del Cauca", lat: 3.393, lng: -76.483, ingeniosCercanos: ["MAYAGUEZ", "MANUELITA"] },
  { id: "valle-el-cerrito", nombre: "El Cerrito", departamento: "Valle del Cauca", lat: 3.68483, lng: -76.3134, ingeniosCercanos: ["PROVIDENCIA", "MANUELITA", "PICHICHI"] },
  { id: "valle-florida", nombre: "Florida", departamento: "Valle del Cauca", lat: 3.32322, lng: -76.2328, ingeniosCercanos: ["INCAUCA", "RIOPAILA_CASTILLA_CASTILLA", "MAYAGUEZ"] },
  { id: "valle-pradera", nombre: "Pradera", departamento: "Valle del Cauca", lat: 3.41918, lng: -76.2428, ingeniosCercanos: ["RIOPAILA_CASTILLA_CASTILLA", "INCAUCA", "MAYAGUEZ"] },
  { id: "valle-ginebra", nombre: "Ginebra", departamento: "Valle del Cauca", lat: 3.72457, lng: -76.266, ingeniosCercanos: ["PICHICHI", "PROVIDENCIA", "MANUELITA"] },
  { id: "valle-guacari", nombre: "Guacarí", departamento: "Valle del Cauca", lat: 3.767, lng: -76.333, ingeniosCercanos: ["PICHICHI", "PROVIDENCIA"] },
  { id: "valle-yumbo", nombre: "Yumbo", departamento: "Valle del Cauca", lat: 3.58058, lng: -76.4948, ingeniosCercanos: ["MAYAGUEZ", "MANUELITA"] },
  { id: "valle-buga", nombre: "Buga", departamento: "Valle del Cauca", lat: 3.9, lng: -76.3, ingeniosCercanos: ["PICHICHI", "CARMELITA", "PROVIDENCIA"] },
  { id: "valle-san-pedro", nombre: "San Pedro", departamento: "Valle del Cauca", lat: 3.99304, lng: -76.228, ingeniosCercanos: ["CARMELITA", "PICHICHI"] },
  { id: "valle-zarzal", nombre: "Zarzal", departamento: "Valle del Cauca", lat: 4.4, lng: -76.083, ingeniosCercanos: ["RIOPAILA_CASTILLA_RIOPAILA"] },
  { id: "valle-la-victoria", nombre: "La Victoria", departamento: "Valle del Cauca", lat: 4.517, lng: -76.033, ingeniosCercanos: ["RIOPAILA_CASTILLA_RIOPAILA"] },
  { id: "valle-obando", nombre: "Obando", departamento: "Valle del Cauca", lat: 4.573, lng: -75.9726, ingeniosCercanos: ["RIOPAILA_CASTILLA_RIOPAILA"] },
  { id: "valle-bugalagrande", nombre: "Bugalagrande", departamento: "Valle del Cauca", lat: 4.21169, lng: -76.1568, ingeniosCercanos: ["RIOPAILA_CASTILLA_RIOPAILA", "CARMELITA"] },
  { id: "valle-sevilla", nombre: "Sevilla", departamento: "Valle del Cauca", lat: 4.267, lng: -75.933, ingeniosCercanos: ["RIOPAILA_CASTILLA_RIOPAILA"] },
  { id: "valle-andalucia", nombre: "Andalucía", departamento: "Valle del Cauca", lat: 4.16701, lng: -76.1662, ingeniosCercanos: ["RIOPAILA_CASTILLA_RIOPAILA", "CARMELITA"] },
  { id: "valle-toro", nombre: "Toro", departamento: "Valle del Cauca", lat: 4.6, lng: -76.067, ingeniosCercanos: ["RIOPAILA_CASTILLA_RIOPAILA"] },
  { id: "cauca-miranda", nombre: "Miranda", departamento: "Cauca — Norte", lat: 3.24991, lng: -76.22814, ingeniosCercanos: ["INCAUCA"] },
  { id: "cauca-corinto", nombre: "Corinto", departamento: "Cauca — Norte", lat: 3.173, lng: -76.263, ingeniosCercanos: ["INCAUCA"] },
  { id: "cauca-caloto", nombre: "Caloto", departamento: "Cauca — Norte", lat: 3.03586, lng: -76.40788, ingeniosCercanos: ["INCAUCA"] },
  { id: "cauca-guachene", nombre: "Guachené", departamento: "Cauca — Norte", lat: 3.13333, lng: -76.3927, ingeniosCercanos: ["INCAUCA"] },
  { id: "cauca-puerto-tejada", nombre: "Puerto Tejada", departamento: "Cauca — Norte", lat: 3.23114, lng: -76.41668, ingeniosCercanos: ["INCAUCA"] },
  { id: "cauca-padilla", nombre: "Padilla", departamento: "Cauca — Norte", lat: 3.22038, lng: -76.31385, ingeniosCercanos: ["INCAUCA"] },
  { id: "cauca-villa-rica", nombre: "Villa Rica", departamento: "Cauca — Norte", lat: 3.17484, lng: -76.46197, ingeniosCercanos: ["INCAUCA"] },
  { id: "cauca-santander-quilichao", nombre: "Santander de Quilichao", departamento: "Cauca — Norte", lat: 3.00945, lng: -76.48494, ingeniosCercanos: ["INCAUCA"] },
  { id: "cauca-buenos-aires", nombre: "Buenos Aires", departamento: "Cauca — Norte", lat: 3.01513, lng: -76.64277, ingeniosCercanos: ["INCAUCA"] },
] as const;

export type MunicipioId = typeof MUNICIPIOS[number]["id"];
export interface PuntoGeografico { lat: number; lng: number }
export interface Municipio extends PuntoGeografico {
  id: MunicipioId;
  nombre: string;
  departamento: "Valle del Cauca" | "Cauca — Norte";
  areaHa?: number;
  ingeniosCercanos: readonly string[];
}
export interface IngenioUbicacion extends PuntoGeografico {
  id: string;
  nombre: string;
  municipioId: MunicipioId;
  estimada: boolean;
}
export const INGENIOS_UBICACIONES: IngenioUbicacion[] = [
  { id: "INCAUCA", nombre: "INCAUCA", municipioId: "cauca-miranda", lat: 3.277414, lng: -76.318763, estimada: false },
  { id: "MANUELITA", nombre: "Manuelita", municipioId: "valle-palmira", lat: 3.58757, lng: -76.30447, estimada: false },
  { id: "MAYAGUEZ", nombre: "Mayagüez", municipioId: "valle-candelaria", lat: 3.4, lng: -76.333, estimada: true },
  { id: "RIOPAILA_CASTILLA_RIOPAILA", nombre: "Riopaila · planta Riopaila", municipioId: "valle-zarzal", lat: 4.299, lng: -76.103, estimada: true },
  { id: "RIOPAILA_CASTILLA_CASTILLA", nombre: "Riopaila Castilla · planta Castilla", municipioId: "valle-pradera", lat: 3.36671, lng: -76.26667, estimada: false },
  { id: "PROVIDENCIA", nombre: "Providencia", municipioId: "valle-el-cerrito", lat: 3.63302, lng: -76.28486, estimada: false },
  { id: "PICHICHI", nombre: "Pichichí", municipioId: "valle-ginebra", lat: 3.771, lng: -76.315, estimada: true },
  { id: "CARMELITA", nombre: "La Carmelita", municipioId: "valle-san-pedro", lat: 3.79, lng: -76.183, estimada: true },
];
export const municipioById = (id: string): Municipio | undefined => MUNICIPIOS.find(m => m.id === id) as Municipio | undefined;
export function distanciaKm(m1: PuntoGeografico, m2: PuntoGeografico): number {
  const rad = (n: number) => n * Math.PI / 180;
  const a = Math.sin(rad(m2.lat - m1.lat) / 2) ** 2
    + Math.cos(rad(m1.lat)) * Math.cos(rad(m2.lat)) * Math.sin(rad(m2.lng - m1.lng) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a))) * 1.30;
}
export function tiempoViajeH(m1: PuntoGeografico, m2: PuntoGeografico, velocidadKmH = 30): number {
  return distanciaKm(m1, m2) / Math.max(1, velocidadKmH);
}
export function ingenioMasCercano(municipios: readonly (Municipio | string)[]): IngenioUbicacion | undefined {
  const ids = municipios.map(m => typeof m === "string" ? municipioById(m) : m).filter((m): m is Municipio => !!m);
  return INGENIOS_UBICACIONES.map(i => ({ ingenio: i, km: ids.length ? Math.min(...ids.map(m => distanciaKm(m, i))) : Infinity }))
    .sort((a, b) => a.km - b.km)[0]?.ingenio;
}
