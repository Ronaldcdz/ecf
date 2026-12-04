// The logic of the create/edit form as pure functions (S2, S4-S9), so Vitest tests it without a
// browser. The component keeps the values and shows them. Same pattern as `cliente-form.ts`.
import { ITBIS_RATES, UNITS_OF_MEASURE } from '@ecf/shared'
import type {
  ItbisRateCode,
  ItemType,
  Servicio,
  ValidationErrors,
} from '@ecf/shared'

// What the user is editing, validated by `servicioInputSchema` of `packages/shared`. Bien o servicio
// and tasa are `undefined` until the user picks one (ADR 0132). The price field owns its text
// ("2,500.00"); the state keeps the number read from it with `priceFromText`, as the clientes
// mask keeps the digits. The optional text is an empty string, never null: the schema saves it
// as null (ADR 0112).
export interface ServicioFormState {
  name: string
  itemType: ItemType | undefined
  itbisRate: ItbisRateCode | undefined
  unitPrice: number | undefined
  unitOfMeasure: number | undefined
  description: string
}

export function emptyForm(): ServicioFormState {
  return {
    name: '',
    itemType: undefined,
    itbisRate: undefined,
    unitPrice: undefined,
    unitOfMeasure: undefined,
    description: '',
  }
}

export function formFromServicio(servicio: Servicio): ServicioFormState {
  return {
    name: servicio.name,
    itemType: servicio.itemType,
    itbisRate: servicio.itbisRate,
    unitPrice: servicio.unitPrice,
    unitOfMeasure: servicio.unitOfMeasure ?? undefined,
    description: servicio.description ?? '',
  }
}

// The price in the field, as the design writes it: "2,500.00" (ADR 0133). The list adds "RD$";
// here the field shows RD$ in front of the input instead.
const PRICE_FORMAT = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function priceInputText(unitPrice: number): string {
  return PRICE_FORMAT.format(unitPrice)
}

// Digits with an optional sign and decimal point, once the commas are gone: "1500", "1500.5",
// ".5", "-5". The sign is kept so the schema can say "El precio no puede ser negativo."
const NUMBER_TEXT = /^-?(\d+\.?\d*|\.\d+)$/

/**
 * What the user typed in the price field, as a number. Commas are thousands separators, as the
 * field shows them ("2,500.00"). Empty gives `undefined` and the schema asks for the price; text
 * that is not a number gives NaN, which the schema rejects with the same message.
 */
export function priceFromText(text: string): number | undefined {
  const plain = text.trim().replaceAll(',', '')
  if (plain === '') return undefined
  return NUMBER_TEXT.test(plain) ? Number(plain) : Number.NaN
}

export interface FormItem<T> {
  label: string
  value: T
}

// "Servicio" first, as in the design (ADR 0132).
export function itemTypeItems(): FormItem<ItemType>[] {
  return [
    { label: 'Servicio', value: 'servicio' },
    { label: 'Bien', value: 'bien' },
  ]
}

// The DGII code is the value; the label is what the list shows ("18 %", "Exento") (S7, ADR 0123).
export function rateItems(): FormItem<ItbisRateCode>[] {
  return ITBIS_RATES.map(({ code, label }) => ({ label, value: code }))
}

export interface UnitItem extends FormItem<number> {
  abbreviation: string
}

// The whole Tabla IV (S8, ADR 0124). The abbreviation is shown next to the name and is searchable.
export function unitItems(): UnitItem[] {
  return UNITS_OF_MEASURE.map(({ code, name, abbreviation }) => ({
    label: name,
    value: code,
    abbreviation,
  }))
}

export function modalTitle(servicio: Servicio | undefined): string {
  return servicio === undefined ? 'Nuevo servicio' : 'Editar servicio'
}

export interface FormError {
  name: string
  message: string
}

// The fields of the form, the names `UForm` can show an error under.
const FORM_FIELDS: ReadonlySet<string> = new Set<keyof ServicioFormState>([
  'name',
  'itemType',
  'itbisRate',
  'unitPrice',
  'unitOfMeasure',
  'description',
])

// Adapted from the clientes layer on purpose: a layer does not import another layer's files.
/**
 * The `{ campo: [mensajes] }` of a 400 answer, as the errors `UForm` shows under each field.
 * A key that is not a field of the form is left out: no field could show it, so the modal
 * tells the user in its alert instead (review R3-002).
 */
export function formErrorsFrom(fieldErrors: ValidationErrors): FormError[] {
  return Object.entries(fieldErrors)
    .filter(([name]) => FORM_FIELDS.has(name))
    .flatMap(([name, messages]) =>
      messages.map((message) => ({ name, message })),
    )
}
