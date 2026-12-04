import { z } from 'zod'

// Answer of a 400: the messages of each field, `{ campo: [mensajes] }` (CLAUDE.md).
export const validationErrorsSchema = z.record(z.string(), z.array(z.string()))

export type ValidationErrors = z.infer<typeof validationErrorsSchema>

export function validationErrorsFrom(error: z.ZodError): ValidationErrors {
  const { fieldErrors } = z.flattenError(error)
  const errors: ValidationErrors = {}
  const byField: Record<string, string[] | undefined> = fieldErrors
  for (const [field, messages] of Object.entries(byField)) {
    if (messages && messages.length > 0) errors[field] = messages
  }
  return errors
}

/**
 * Like validationErrorsFrom, but keyed by the whole path, so errors inside lists keep their place:
 * `{ 'lines.0.quantity': [...] }`. Same `{ campo: [mensajes] }` shape; used by forms with nested fields.
 */
export function validationErrorsByPath(error: z.ZodError): ValidationErrors {
  const errors: ValidationErrors = {}
  for (const issue of error.issues) {
    const field = issue.path.map(String).join('.')
    const messages = (errors[field] ??= [])
    if (!messages.includes(issue.message)) messages.push(issue.message)
  }
  return errors
}

export const errorMessageSchema = z.object({ message: z.string().min(1) })

export type ErrorMessage = z.infer<typeof errorMessageSchema>
