import { z } from 'zod'
import { isUnitOfMeasureCode } from './tabla-iv'

// DGII field 9 <IndicadorBienoServicio>: 1 = bien, 2 = servicio; mandatory for e-CF 31-34
// (docs/dgii/formato-e-cf-v1.0.pdf p. 36; ADR 0121). The app stores the word, readable in code and data;
// DGII_ITEM_TYPE_CODE gives the number the e-CF XML needs.
export const ITEM_TYPES = ['bien', 'servicio'] as const
export type ItemType = (typeof ITEM_TYPES)[number]
export const DGII_ITEM_TYPE_CODE: Record<ItemType, 1 | 2> = {
  bien: 1,
  servicio: 2,
}

// DGII field 4 <IndicadorFacturacion> (formato-e-cf-v1.0.pdf p. 35): 1 = ITBIS 18 %, 2 = ITBIS 16 %,
// 3 = ITBIS 0 %, 4 = Exento. Code 0 (No facturable) is not offered (ADR 0123). The app stores the code,
// not the percentage, so exento and 0 % stay different even though both add no tax.
export const ITBIS_RATES = [
  { code: 1, percent: 18, label: '18 %' },
  { code: 2, percent: 16, label: '16 %' },
  { code: 3, percent: 0, label: '0 %' },
  { code: 4, percent: 0, label: 'Exento' },
] as const
export type ItbisRate = (typeof ITBIS_RATES)[number]
export type ItbisRateCode = ItbisRate['code']
const ITBIS_RATE_CODES = ITBIS_RATES.map((rate) => rate.code)

/** The rate with this DGII code; the type only allows the four codes, so it always exists. */
export function itbisRateOf(code: ItbisRateCode): ItbisRate {
  return ITBIS_RATES.find((rate) => rate.code === code) as ItbisRate
}

// Limits of the item fields, formato-e-cf-v1.0.pdf p. 36: 8 <NombreItem> 80, 10 <DescripcionItem> 1000.
// Exported so the form's maxlength and counters use the same numbers as the schema (review R2-001).
export const SERVICIO_NAME_MAX = 80
export const SERVICIO_DESCRIPTION_MAX = 1000
const NAME_MAX = SERVICIO_NAME_MAX
const DESCRIPTION_MAX = SERVICIO_DESCRIPTION_MAX
// Highest price (ADR 0136). The DGII allows 16 whole digits (field 25, p. 40), but a JS number keeps
// only about 15-16 digits in total. This cap is far below the point where a number loses cents,
// so hasAtMostTwoDecimals is reliable for every allowed price.
const UNIT_PRICE_MAX = 999_999_999.99
// The cap as the UI writes amounts (RD$999,999,999.99), built from UNIT_PRICE_MAX so the message follows it.
const UNIT_PRICE_MAX_TEXT = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(UNIT_PRICE_MAX)

// The UI texts approved in the T2 design (ADRs 0132, 0133); the max-length texts follow the clientes style.
const MESSAGES = {
  name: 'Escribe el nombre del servicio.',
  nameMax: `El nombre no puede pasar de ${NAME_MAX} caracteres.`,
  itemType: 'Elige si es un bien o un servicio.',
  unitPrice: 'Escribe el precio.',
  unitPriceNegative: 'El precio no puede ser negativo.',
  unitPriceMax: `El precio no puede pasar de RD$${UNIT_PRICE_MAX_TEXT}.`,
  unitPriceDecimals: 'Usa como máximo 2 decimales.',
  itbisRate: 'Elige la tasa de ITBIS.',
  descriptionType: 'La descripción debe ser texto.',
  descriptionMax: `La descripción no puede pasar de ${DESCRIPTION_MAX} caracteres.`,
  unitOfMeasure: 'Elige una unidad de medida válida.',
} as const

/**
 * At most 2 decimals (ADR 0129; the DGII allows 4, field 25, p. 40).
 * Prices are binary floats, so 0.29 * 100 gives 28.999999999999996: the check allows that tiny
 * error and still catches a real third decimal, such as 1500.255 (150025.49999… is half a cent off).
 * The tolerance is absolute, so it only holds for moderate amounts; every price up to UNIT_PRICE_MAX
 * is one. Do not reuse it for amounts that can grow without limit, such as invoice totals.
 */
function hasAtMostTwoDecimals(value: number): boolean {
  const cents = value * 100
  return Math.abs(cents - Math.round(cents)) < 1e-6
}

// An empty optional text is saved as null, as in clientes (ADR 0112).
function emptyToNull(value: string | null | undefined): string | null {
  if (value == null) return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

const servicioFields = z.object({
  name: z
    .string({ error: MESSAGES.name })
    .trim()
    .min(1, MESSAGES.name)
    .max(NAME_MAX, MESSAGES.nameMax),
  itemType: z.enum(ITEM_TYPES, { error: MESSAGES.itemType }),
  // The price is stored without ITBIS; the invoice adds the tax (ADR 0122).
  unitPrice: z
    .number({ error: MESSAGES.unitPrice })
    .min(0, MESSAGES.unitPriceNegative)
    .max(UNIT_PRICE_MAX, MESSAGES.unitPriceMax)
    // Over the cap, only the cap message shows: the decimals do not matter for a price that cannot be saved.
    .refine(
      (value) => value > UNIT_PRICE_MAX || hasAtMostTwoDecimals(value),
      MESSAGES.unitPriceDecimals,
    ),
  itbisRate: z.literal(ITBIS_RATE_CODES, { error: MESSAGES.itbisRate }),
  description: z
    .string({ error: MESSAGES.descriptionType })
    .nullish()
    .transform(emptyToNull)
    .pipe(z.string().max(DESCRIPTION_MAX, MESSAGES.descriptionMax).nullable()),
  // Optional; when given, a Tabla IV code (formato-e-cf-v1.0.pdf pp. 85-87; ADR 0124).
  unitOfMeasure: z
    .number({ error: MESSAGES.unitOfMeasure })
    .refine(isUnitOfMeasureCode, MESSAGES.unitOfMeasure)
    .nullish()
    .transform((value) => value ?? null),
})

/** What the create/edit form sends; one schema for both, as in clientes (ADR 0131). */
export const servicioInputSchema = servicioFields

export type ServicioInput = z.input<typeof servicioInputSchema>
export type ServicioData = z.output<typeof servicioInputSchema>

/** A saved service, as the API answers it: a UUID id plus the same field rules as the form. */
export const servicioSchema = servicioFields.extend({ id: z.uuid() })

export type Servicio = z.output<typeof servicioSchema>

export const serviciosSchema = z.array(servicioSchema)

/**
 * The list order: name, A to Z (ADR 0130). `localeCompare('es')` sorts by letter first, so "soporte"
 * comes after "Asesoría" and "Álbum" goes with the A's; only names that differ just in case or accents
 * ("Diseño", "diseño") are ordered by that difference. Repeated names are allowed (ADR 0128): services
 * with exactly the same name keep their order, because Array.sort is stable (review R2-002). A copy is returned.
 */
export function sortServicios(servicios: readonly Servicio[]): Servicio[] {
  return [...servicios].sort((a, b) => a.name.localeCompare(b.name, 'es'))
}
