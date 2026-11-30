// The logic of the create/edit form as pure functions (S5, S6, S11, ADR 0087, 0104), so
// Vitest tests it without a browser. The component keeps the values and shows them.
import { PROVINCES, municipalitiesOf } from '@ecf/shared'
import type { Cliente, DocumentType, ValidationErrors } from '@ecf/shared'

// What the user is editing. The optional text fields are empty strings, never null: an empty
// field is saved as null by the schema (ADR 0112). The provincia and the municipio are
// `undefined` until the user chooses one.
export interface ClienteFormState {
  documentType: DocumentType
  documentNumber: string // digits only; the mask only changes what is shown (S11)
  businessName: string
  email: string
  address: string
  province: string | undefined
  municipality: string | undefined
}

export function emptyForm(): ClienteFormState {
  return {
    documentType: 'rnc',
    documentNumber: '',
    businessName: '',
    email: '',
    address: '',
    province: undefined,
    municipality: undefined,
  }
}

export function formFromCliente(cliente: Cliente): ClienteFormState {
  return {
    documentType: cliente.documentType,
    documentNumber: cliente.documentNumber,
    businessName: cliente.businessName,
    email: cliente.email ?? '',
    address: cliente.address ?? '',
    province: cliente.province ?? undefined,
    municipality: cliente.municipality ?? undefined,
  }
}

/**
 * The form after the user picks a provincia. The municipio list follows the provincia, so a
 * different provincia empties the municipio (S6, ADR 0087); the same one keeps it.
 */
export function withProvince(
  form: ClienteFormState,
  province: string | null | undefined,
): ClienteFormState {
  const next = province ?? undefined
  if (next === form.province) return form
  return { ...form, province: next, municipality: undefined }
}

/** Changing the document type empties the number (ADR 0104); choosing the same type keeps it. */
export function withDocumentType(
  form: ClienteFormState,
  documentType: DocumentType,
): ClienteFormState {
  if (documentType === form.documentType) return form
  return { ...form, documentType, documentNumber: '' }
}

export interface FormItem {
  label: string
  value: string
}

export function provinceFormItems(): FormItem[] {
  return PROVINCES.map(({ code, name }) => ({ label: name, value: code }))
}

export function municipalityItems(province: string | undefined): FormItem[] {
  if (province === undefined) return []
  return municipalitiesOf(province).map(({ code, name }) => ({
    label: name,
    value: code,
  }))
}

// Examples of the formats of S11: RNC 1-01-12345-6 and cédula 001-1234567-8.
export function documentPlaceholder(type: DocumentType): string {
  return type === 'rnc' ? '1-01-12345-6' : '001-1234567-8'
}

export function modalTitle(cliente: Cliente | undefined): string {
  return cliente === undefined ? 'Nuevo cliente' : 'Editar cliente'
}

export interface FormError {
  name: string
  message: string
}

/** The `{ campo: [mensajes] }` of a 400 answer, as the errors `UForm` shows under each field. */
export function formErrorsFrom(fieldErrors: ValidationErrors): FormError[] {
  return Object.entries(fieldErrors).flatMap(([name, messages]) =>
    messages.map((message) => ({ name, message })),
  )
}
