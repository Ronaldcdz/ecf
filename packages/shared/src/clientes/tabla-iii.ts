// Tabla III "Codificación Provincias y Municipios", DGII Formato e-CF v1.0
// (docs/dgii/formato-e-cf-v1.0.pdf, printed pp. 62-83; source: ONE, updated to 30 June 2014).
// The table has three levels of 6-digit codes: province (XX0000), municipio (XXYY00) and
// distrito municipal (XXYYZZ). Only the first two are stored; the distrito municipal goes in
// the address (ADR 0114). The names are the table's, written in title case for the dropdowns.

export interface TablaIIIEntry {
  readonly code: string
  readonly name: string
}

export const PROVINCES: readonly TablaIIIEntry[] = [
  { code: '010000', name: 'Distrito Nacional' },
  { code: '020000', name: 'Azua' },
  { code: '030000', name: 'Bahoruco' },
  { code: '040000', name: 'Barahona' },
  { code: '050000', name: 'Dajabón' },
  { code: '060000', name: 'Duarte' },
  { code: '070000', name: 'Elías Piña' },
  { code: '080000', name: 'El Seibo' },
  { code: '090000', name: 'Espaillat' },
  { code: '100000', name: 'Independencia' },
  { code: '110000', name: 'La Altagracia' },
  { code: '120000', name: 'La Romana' },
  { code: '130000', name: 'La Vega' },
  { code: '140000', name: 'María Trinidad Sánchez' },
  { code: '150000', name: 'Monte Cristi' },
  { code: '160000', name: 'Pedernales' },
  { code: '170000', name: 'Peravia' },
  { code: '180000', name: 'Puerto Plata' },
  { code: '190000', name: 'Hermanas Mirabal' },
  { code: '200000', name: 'Samaná' },
  { code: '210000', name: 'San Cristóbal' },
  { code: '220000', name: 'San Juan' },
  { code: '230000', name: 'San Pedro de Macorís' },
  { code: '240000', name: 'Sánchez Ramírez' },
  { code: '250000', name: 'Santiago' },
  { code: '260000', name: 'Santiago Rodríguez' },
  { code: '270000', name: 'Valverde' },
  { code: '280000', name: 'Monseñor Nouel' },
  { code: '290000', name: 'Monte Plata' },
  { code: '300000', name: 'Hato Mayor' },
  { code: '310000', name: 'San José de Ocoa' },
  { code: '320000', name: 'Santo Domingo' },
]

export const MUNICIPALITIES: readonly TablaIIIEntry[] = [
  { code: '010100', name: 'Santo Domingo de Guzmán' },
  { code: '020100', name: 'Azua' },
  { code: '020200', name: 'Las Charcas' },
  { code: '020300', name: 'Las Yayas de Viajama' },
  { code: '020400', name: 'Padre las Casas' },
  { code: '020500', name: 'Peralta' },
  { code: '020600', name: 'Sabana Yegua' },
  { code: '020700', name: 'Pueblo Viejo' },
  { code: '020800', name: 'Tábara Arriba' },
  { code: '020900', name: 'Guayabal' },
  { code: '021000', name: 'Estebanía' },
  { code: '030200', name: 'Galván' },
  { code: '030300', name: 'Tamayo' },
  { code: '030400', name: 'Villa Jaragua' },
  { code: '030500', name: 'Los Ríos' },
  { code: '040100', name: 'Barahona' },
  { code: '040200', name: 'Cabral' },
  { code: '040300', name: 'Enriquillo' },
  { code: '040400', name: 'Paraíso' },
  { code: '040500', name: 'Vicente Noble' },
  { code: '040600', name: 'El Peñón' },
  { code: '040700', name: 'La Ciénaga' },
  { code: '040800', name: 'Fundación' },
  { code: '040900', name: 'Las Salinas' },
  { code: '041000', name: 'Polo' },
  { code: '041100', name: 'Jaquimeyes' },
  { code: '050100', name: 'Dajabón' },
  { code: '050200', name: 'Loma de Cabrera' },
  { code: '050300', name: 'Partido' },
  { code: '050400', name: 'Restauración' },
  { code: '050500', name: 'El Pino' },
  { code: '060100', name: 'San Francisco de Macorís' },
  { code: '060200', name: 'Arenoso' },
  { code: '060300', name: 'Castillo' },
  { code: '060400', name: 'Pimentel' },
  { code: '060500', name: 'Villa Riva' },
  { code: '060600', name: 'Las Guáranas' },
  { code: '060700', name: 'Eugenio María de Hostos' },
  { code: '070100', name: 'Comendador' },
  { code: '070200', name: 'Bánica' },
  { code: '070300', name: 'El Llano' },
  { code: '070400', name: 'Hondo Valle' },
  { code: '070500', name: 'Pedro Santana' },
  { code: '070600', name: 'Juan Santiago' },
  { code: '080100', name: 'El Seibo' },
  { code: '080200', name: 'Miches' },
  { code: '090100', name: 'Moca' },
  { code: '090200', name: 'Cayetano Germosén' },
  { code: '090300', name: 'Gaspar Hernández' },
  { code: '090400', name: 'Jamao Al Norte' },
  { code: '100100', name: 'Jimaní' },
  { code: '100200', name: 'Duvergé' },
  { code: '100300', name: 'La Descubierta' },
  { code: '100400', name: 'Postrer Río' },
  { code: '100500', name: 'Cristóbal' },
  { code: '100600', name: 'Mella' },
  { code: '110100', name: 'Higüey' },
  { code: '110200', name: 'San Rafael del Yuma' },
  { code: '120100', name: 'La Romana' },
  { code: '120200', name: 'Guaymate' },
  { code: '120300', name: 'Villa Hermosa' },
  { code: '130100', name: 'La Vega' },
  { code: '130200', name: 'Constanza' },
  { code: '130300', name: 'Jarabacoa' },
  { code: '130400', name: 'Jima Abajo' },
  { code: '140100', name: 'Nagua' },
  { code: '140200', name: 'Cabrera' },
  { code: '140300', name: 'El Factor' },
  { code: '140400', name: 'Río San Juan' },
  { code: '150100', name: 'Monte Cristi' },
  { code: '150200', name: 'Castañuelas' },
  { code: '150300', name: 'Guayubín' },
  { code: '150400', name: 'Las Matas de Santa Cruz' },
  { code: '150500', name: 'Pepillo Salcedo' },
  { code: '150600', name: 'Villa Vásquez' },
  { code: '160100', name: 'Pedernales' },
  { code: '160200', name: 'Oviedo' },
  { code: '170100', name: 'Baní' },
  { code: '170200', name: 'Nizao' },
  { code: '170300', name: 'Matanzas' },
  { code: '180100', name: 'Puerto Plata' },
  { code: '180200', name: 'Altamira' },
  { code: '180300', name: 'Guananico' },
  { code: '180400', name: 'Imbert' },
  { code: '180500', name: 'Los Hidalgos' },
  { code: '180600', name: 'Luperón' },
  { code: '180700', name: 'Sosúa' },
  { code: '180800', name: 'Villa Isabela' },
  { code: '180900', name: 'Villa Montellano' },
  { code: '190100', name: 'Salcedo' },
  { code: '190200', name: 'Tenares' },
  { code: '190300', name: 'Villa Tapia' },
  { code: '200100', name: 'Samaná' },
  { code: '200200', name: 'Sánchez' },
  { code: '200300', name: 'Las Terrenas' },
  { code: '210100', name: 'San Cristóbal' },
  { code: '210300', name: 'Bajos de Haina' },
  { code: '210400', name: 'Cambita Garabitos' },
  { code: '210500', name: 'Villa Altagracia' },
  { code: '210600', name: 'Yaguate' },
  { code: '210700', name: 'San Gregorio de Nigua' },
  { code: '210800', name: 'Los Cacaos' },
  { code: '220100', name: 'San Juan' },
  { code: '220200', name: 'Bohechío' },
  { code: '220300', name: 'El Cercado' },
  { code: '220400', name: 'Juan de Herrera' },
  { code: '220500', name: 'Las Matas de Farfán' },
  { code: '220600', name: 'Vallejuelo' },
  { code: '230100', name: 'San Pedro de Macorís' },
  { code: '230200', name: 'Los Llanos' },
  { code: '230300', name: 'Ramón Santana' },
  { code: '230400', name: 'Consuelo' },
  { code: '230500', name: 'Quisqueya' },
  { code: '230600', name: 'Guayacanes' },
  { code: '240100', name: 'Cotuí' },
  { code: '240200', name: 'Cevicos' },
  { code: '240300', name: 'Fantino' },
  { code: '240400', name: 'La Mata' },
  { code: '250100', name: 'Santiago' },
  { code: '250200', name: 'Bisonó' },
  { code: '250300', name: 'Jánico' },
  { code: '250400', name: 'Licey Al Medio' },
  { code: '250500', name: 'San José de las Matas' },
  { code: '250600', name: 'Tamboril' },
  { code: '250700', name: 'Villa González' },
  { code: '250800', name: 'Puñal' },
  { code: '250900', name: 'Sabana Iglesia' },
  { code: '251000', name: 'Baitoa' },
  { code: '260100', name: 'San Ignacio de Sabaneta' },
  { code: '260200', name: 'Villa los Almácigos' },
  { code: '260300', name: 'Monción' },
  { code: '270100', name: 'Mao' },
  { code: '270200', name: 'Esperanza' },
  { code: '270300', name: 'Laguna Salada' },
  { code: '280100', name: 'Bonao' },
  { code: '280200', name: 'Maimón' },
  { code: '280300', name: 'Piedra Blanca' },
  { code: '290100', name: 'Monte Plata' },
  { code: '290200', name: 'Bayaguana' },
  { code: '290300', name: 'Sabana Grande de Boyá' },
  { code: '290400', name: 'Yamasá' },
  { code: '290500', name: 'Peralvillo' },
  { code: '300100', name: 'Hato Mayor' },
  { code: '300200', name: 'Sabana de la Mar' },
  { code: '300300', name: 'El Valle' },
  { code: '310100', name: 'San José de Ocoa' },
  { code: '310200', name: 'Sabana Larga' },
  { code: '310300', name: 'Rancho Arriba' },
  { code: '320100', name: 'Santo Domingo Este' },
  { code: '320200', name: 'Santo Domingo Oeste' },
  { code: '320300', name: 'Santo Domingo Norte' },
  { code: '320400', name: 'Boca Chica' },
  { code: '320500', name: 'San Antonio de Guerra' },
  { code: '320600', name: 'Los Alcarrizos' },
  { code: '320700', name: 'Pedro Brand' },
]

const PROVINCE_CODES: ReadonlySet<string> = new Set(
  PROVINCES.map(({ code }) => code),
)
const MUNICIPALITY_CODES: ReadonlySet<string> = new Set(
  MUNICIPALITIES.map(({ code }) => code),
)

export function isProvinceCode(code: string): boolean {
  return PROVINCE_CODES.has(code)
}

export function isMunicipalityCode(code: string): boolean {
  return MUNICIPALITY_CODES.has(code)
}

// A municipality code starts with the two digits of its province (010100 is in 010000).
function provincePrefix(provinceCode: string): string {
  return provinceCode.slice(0, 2)
}

/** The municipalities of one province, for the linked "Municipio" dropdown (S6). */
export function municipalitiesOf(
  provinceCode: string,
): readonly TablaIIIEntry[] {
  if (!isProvinceCode(provinceCode)) return []
  const prefix = provincePrefix(provinceCode)
  return MUNICIPALITIES.filter(({ code }) => code.startsWith(prefix))
}

/** True only when both codes exist and the municipality is inside that province. */
export function municipalityBelongsTo(
  provinceCode: string,
  municipalityCode: string,
): boolean {
  return (
    isProvinceCode(provinceCode) &&
    isMunicipalityCode(municipalityCode) &&
    municipalityCode.startsWith(provincePrefix(provinceCode))
  )
}

/** The name of a province code of Tabla III, or undefined when the code is not a province. */
export function provinceNameOf(code: string): string | undefined {
  return PROVINCES.find((province) => province.code === code)?.name
}

/** The name of a municipality code of Tabla III, or undefined when the code is not a municipality. */
export function municipalityNameOf(code: string): string | undefined {
  return MUNICIPALITIES.find((municipality) => municipality.code === code)?.name
}
