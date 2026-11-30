import { z } from 'zod'
import type { ValidationErrors } from '../errors'
import {
  isMunicipalityCode,
  isProvinceCode,
  municipalityBelongsTo,
} from './tabla-iii'

export const DOCUMENT_TYPES = ['rnc', 'cedula'] as const
export type DocumentType = (typeof DOCUMENT_TYPES)[number]

// DGII field 38 <RNCComprador>: length "9 u 11", type NUM (docs/dgii/formato-e-cf-v1.0.pdf p. 13).
// Story criterion S2: RNC has 9 digits, cédula 11. Only length and digits, no check digit (ADR 0093).
const DOCUMENT_LENGTH: Record<DocumentType, number> = { rnc: 9, cedula: 11 }

// Limits of the buyer fields, DGII formato-e-cf-v1.0.pdf p. 14:
// 40 razón social 150, 42 correo 80, 43 dirección 100, 44-45 provincia/municipio Tabla III codes
// (only the codes in tabla-iii.ts count; the table itself is the length and format check).
const BUSINESS_NAME_MAX = 150
const EMAIL_MAX = 80
const ADDRESS_MAX = 100
const DIGITS_ONLY = /^\d+$/

const MESSAGES = {
  documentType: 'Elige el tipo de documento',
  documentNumber: 'Escribe el número de documento',
  documentEmpty: { rnc: 'Escribe el RNC', cedula: 'Escribe la cédula' },
  documentLength: {
    rnc: 'El RNC debe tener 9 dígitos',
    cedula: 'La cédula debe tener 11 dígitos',
  },
  documentDigits: 'Escribe solo números',
  documentDuplicate: {
    rnc: 'Ya existe un cliente con este RNC.',
    cedula: 'Ya existe un cliente con esta cédula.',
  },
  businessName: 'Escribe la razón social',
  businessNameMax: `La razón social no puede pasar de ${BUSINESS_NAME_MAX} caracteres`,
  email: 'Escribe un correo válido',
  emailMax: `El correo no puede pasar de ${EMAIL_MAX} caracteres`,
  addressMax: `La dirección no puede pasar de ${ADDRESS_MAX} caracteres`,
  province: 'Elige una provincia válida',
  municipality: 'Elige un municipio válido',
  municipalityWithoutProvince: 'Elige primero la provincia',
  municipalityOutsideProvince: 'El municipio no pertenece a la provincia',
} as const

// An empty optional field is saved as null (ADR 0112): spaces around are removed,
// and "" or only spaces become null.
function emptyToNull(value: string | null | undefined): string | null {
  if (value == null) return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

// ZodType<Output, Input>: the inner schema must take a string in and give a string out.
function optionalText<T extends z.ZodType<string, string>>(schema: T) {
  return z.string().nullish().transform(emptyToNull).pipe(schema.nullable())
}

const clienteFields = z.object({
  documentType: z.enum(DOCUMENT_TYPES, { error: MESSAGES.documentType }),
  documentNumber: z.string({ error: MESSAGES.documentNumber }).trim(),
  businessName: z
    .string({ error: MESSAGES.businessName })
    .trim()
    .min(1, MESSAGES.businessName)
    .max(BUSINESS_NAME_MAX, MESSAGES.businessNameMax),
  email: optionalText(
    z.email({ error: MESSAGES.email }).max(EMAIL_MAX, MESSAGES.emailMax),
  ),
  address: optionalText(z.string().max(ADDRESS_MAX, MESSAGES.addressMax)),
  province: optionalText(z.string().refine(isProvinceCode, MESSAGES.province)),
  municipality: optionalText(
    z.string().refine(isMunicipalityCode, MESSAGES.municipality),
  ),
})

const documentFields = clienteFields.pick({
  documentType: true,
  documentNumber: true,
})
const locationFields = clienteFields.pick({
  province: true,
  municipality: true,
})

/**
 * The one document rule, shared by the form schema and the saved-client schema
 * (review findings R2-001 and R3-saved-schema-type-length): not empty, digits only,
 * and exactly the length of its type, taken from DOCUMENT_LENGTH.
 */
function checkDocument(
  {
    documentType,
    documentNumber,
  }: { documentType: DocumentType; documentNumber: string },
  ctx: z.RefinementCtx,
) {
  const path = ['documentNumber']
  if (documentNumber === '') {
    ctx.addIssue({
      code: 'custom',
      path,
      message: MESSAGES.documentEmpty[documentType],
    })
  } else if (!DIGITS_ONLY.test(documentNumber)) {
    ctx.addIssue({ code: 'custom', path, message: MESSAGES.documentDigits })
  } else if (documentNumber.length !== DOCUMENT_LENGTH[documentType]) {
    ctx.addIssue({
      code: 'custom',
      path,
      message: MESSAGES.documentLength[documentType],
    })
  }
}

/**
 * The location rule, shared like checkDocument (review R3-municipality-province-link, S6):
 * a municipio needs a provincia and must be inside it. The form's linked dropdowns already
 * make a wrong pair impossible; this keeps the same rule for any other caller, such as the API.
 * It runs only when both codes are valid on their own, so each bad code reports one error.
 */
function checkLocation(
  {
    province,
    municipality,
  }: { province: string | null; municipality: string | null },
  ctx: z.RefinementCtx,
) {
  if (municipality === null) return
  const path = ['municipality']
  if (province === null) {
    ctx.addIssue({
      code: 'custom',
      path,
      message: MESSAGES.municipalityWithoutProvince,
    })
  } else if (!municipalityBelongsTo(province, municipality)) {
    ctx.addIssue({
      code: 'custom',
      path,
      message: MESSAGES.municipalityOutsideProvince,
    })
  }
}

/**
 * What the create/edit form sends; one schema for both (ADR 0097).
 * The length of the number depends on the document type, so it is checked on the whole object.
 * `when` makes that check run even if another field is missing or has the wrong type:
 * by default Zod 4 skips object-level checks after such an "aborting" issue
 * (a failed min/max/regex does not abort, so those never block it).
 */
export const clienteInputSchema = clienteFields
  .superRefine(checkDocument, {
    when: (payload) => documentFields.safeParse(payload.value).success,
  })
  .superRefine(checkLocation, {
    when: (payload) => locationFields.safeParse(payload.value).success,
  })

export type ClienteInput = z.input<typeof clienteInputSchema>
export type ClienteData = z.output<typeof clienteInputSchema>

/** A saved client, as the API answers it: UUID id (ADR 0111), optional fields null when empty (ADR 0112). */
// The document and the location follow the same rules as the form (checkDocument,
// checkLocation), so data from the mock or the API that breaks them is caught at the boundary.
export const clienteSchema = z
  .object({
    id: z.uuid(),
    documentType: z.enum(DOCUMENT_TYPES),
    documentNumber: z.string(),
    businessName: z.string().trim().min(1).max(BUSINESS_NAME_MAX),
    email: z.email().max(EMAIL_MAX).nullable(),
    address: z.string().max(ADDRESS_MAX).nullable(),
    province: z.string().refine(isProvinceCode).nullable(),
    municipality: z.string().refine(isMunicipalityCode).nullable(),
  })
  .superRefine(checkDocument)
  .superRefine(checkLocation)

export type Cliente = z.infer<typeof clienteSchema>

export const clientesSchema = z.array(clienteSchema)

/** The 400 answer when the document number already belongs to another client (ADR 0092). */
export function duplicateDocumentErrors(
  documentType: DocumentType,
): ValidationErrors {
  return { documentNumber: [MESSAGES.documentDuplicate[documentType]] }
}

/**
 * The list order: razón social, A to Z (S14). `localeCompare('es')` ignores case and puts
 * "Ávila" with the A's. The mock server and the browser both use this one function (ADR 0117),
 * so a client saved in the browser lands where the server would have put it. A copy is returned.
 */
export function sortClientes(clientes: readonly Cliente[]): Cliente[] {
  return [...clientes].sort((a, b) =>
    a.businessName.localeCompare(b.businessName, 'es'),
  )
}
