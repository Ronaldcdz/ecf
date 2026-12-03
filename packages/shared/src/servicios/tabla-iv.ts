// Tabla IV "Codificación unidad de medida", DGII Formato e-CF v1.0
// (docs/dgii/formato-e-cf-v1.0.pdf, printed pp. 85-87). The e-CF item field 12 <UnidadMedida> takes the code.
// The whole table is offered in a searchable dropdown (ADR 0124). Abbreviations and names are copied
// exactly as the table writes them, including "kWh" in lowercase and plural names such as "Galones".

export interface TablaIVEntry {
  readonly code: number
  readonly abbreviation: string
  readonly name: string
}

export const UNITS_OF_MEASURE: readonly TablaIVEntry[] = [
  { code: 1, abbreviation: 'BARR', name: 'Barril' },
  { code: 2, abbreviation: 'BOL', name: 'Bolsa' },
  { code: 3, abbreviation: 'BOT', name: 'Bote' },
  { code: 4, abbreviation: 'BULTO', name: 'Bultos' },
  { code: 5, abbreviation: 'BOTELLA', name: 'Botella' },
  { code: 6, abbreviation: 'CAJ', name: 'Caja/Cajón' },
  { code: 7, abbreviation: 'CAJETILLA', name: 'Cajetilla' },
  { code: 8, abbreviation: 'CM', name: 'Centímetro' },
  { code: 9, abbreviation: 'CIL', name: 'Cilindro' },
  { code: 10, abbreviation: 'CONJ', name: 'Conjunto' },
  { code: 11, abbreviation: 'CONT', name: 'Contenedor' },
  { code: 12, abbreviation: 'DÍA', name: 'Día' },
  { code: 13, abbreviation: 'DOC', name: 'Docena' },
  { code: 14, abbreviation: 'FARD', name: 'Fardo' },
  { code: 15, abbreviation: 'GL', name: 'Galones' },
  { code: 16, abbreviation: 'GRAD', name: 'Grado' },
  { code: 17, abbreviation: 'GR', name: 'Gramo' },
  { code: 18, abbreviation: 'GRAN', name: 'Granel' },
  { code: 19, abbreviation: 'HOR', name: 'Hora' },
  { code: 20, abbreviation: 'HUAC', name: 'Huacal' },
  { code: 21, abbreviation: 'KG', name: 'Kilogramo' },
  { code: 22, abbreviation: 'kWh', name: 'Kilovatio Hora' },
  { code: 23, abbreviation: 'LB', name: 'Libra' },
  { code: 24, abbreviation: 'LITRO', name: 'Litro' },
  { code: 25, abbreviation: 'LOT', name: 'Lote' },
  { code: 26, abbreviation: 'M', name: 'Metro' },
  { code: 27, abbreviation: 'M2', name: 'Metro Cuadrado' },
  { code: 28, abbreviation: 'M3', name: 'Metro Cúbico' },
  { code: 29, abbreviation: 'MMBTU', name: 'Millones de Unidades Térmicas' },
  { code: 30, abbreviation: 'MIN', name: 'Minuto' },
  { code: 31, abbreviation: 'PAQ', name: 'Paquete' },
  { code: 32, abbreviation: 'PAR', name: 'Par' },
  { code: 33, abbreviation: 'PIE', name: 'Pie' },
  { code: 34, abbreviation: 'PZA', name: 'Pieza' },
  { code: 35, abbreviation: 'ROL', name: 'Rollo' },
  { code: 36, abbreviation: 'SOBR', name: 'Sobre' },
  { code: 37, abbreviation: 'SEG', name: 'Segundo' },
  { code: 38, abbreviation: 'TANQUE', name: 'Tanque' },
  { code: 39, abbreviation: 'TONE', name: 'Tonelada' },
  { code: 40, abbreviation: 'TUB', name: 'Tubo' },
  { code: 41, abbreviation: 'YD', name: 'Yarda' },
  { code: 42, abbreviation: 'YD2', name: 'Yarda cuadrada' },
  { code: 43, abbreviation: 'UND', name: 'Unidad' },
  { code: 44, abbreviation: 'EA', name: 'Elemento' },
  { code: 45, abbreviation: 'MILLAR', name: 'Millar' },
  { code: 46, abbreviation: 'SAC', name: 'Saco' },
  { code: 47, abbreviation: 'LAT', name: 'Lata' },
  { code: 48, abbreviation: 'DIS', name: 'Display' },
  { code: 49, abbreviation: 'BID', name: 'Bidón' },
  { code: 50, abbreviation: 'RAC', name: 'Ración' },
  { code: 51, abbreviation: 'Q', name: 'Quintal' },
  {
    code: 52,
    abbreviation: 'GRT',
    name: 'Gross Register Tonnage (Toneladas de registro bruto)',
  },
  { code: 53, abbreviation: 'P2', name: 'Pie cuadrado' },
  { code: 54, abbreviation: 'PAX', name: 'Pasajero' },
  { code: 55, abbreviation: 'PULG', name: 'Pulgadas' },
  { code: 56, abbreviation: 'STAY', name: 'Parqueo barcos en muelle' },
  { code: 57, abbreviation: 'BDJ', name: 'Bandeja' },
  { code: 58, abbreviation: 'HA', name: 'Hectárea' },
  { code: 59, abbreviation: 'ML', name: 'Mililitro' },
  { code: 60, abbreviation: 'MG', name: 'Miligramo' },
  { code: 61, abbreviation: 'OZ', name: 'Onzas' },
  { code: 62, abbreviation: 'OZT', name: 'Onzas Troy' },
]

const BY_CODE = new Map(UNITS_OF_MEASURE.map((unit) => [unit.code, unit]))

/** True when the code is one of the 62 codes of Tabla IV. */
export function isUnitOfMeasureCode(code: number): boolean {
  return BY_CODE.has(code)
}

/** The unit with this code, or undefined when the code is not in Tabla IV. */
export function unitOfMeasureOf(code: number): TablaIVEntry | undefined {
  return BY_CODE.get(code)
}
