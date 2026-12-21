import { z } from 'zod'
import {
  isMunicipalityCode,
  isProvinceCode,
  municipalityBelongsTo,
} from '../clientes/tabla-iii'

const INVALID_EMAIL = 'Escribe un correo válido'
const MISSING_PASSWORD = 'Escribe tu contraseña'

/**
 * The email is trimmed and lowercased before its format is checked (ADR 0074).
 * The password is kept as typed: spaces can be part of it.
 */
export const loginSchema = z.object({
  email: z
    .string({ error: INVALID_EMAIL })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: INVALID_EMAIL })),
  password: z.string({ error: MISSING_PASSWORD }).min(1, MISSING_PASSWORD),
})

export type LoginInput = z.input<typeof loginSchema>
export type LoginData = z.output<typeof loginSchema>

/**
 * The active company is the issuer of the invoices. It carries the issuer data the printed
 * invoice shows (Informe técnico e-CF §18.2.1.B, p. 29), with the limits of the issuer fields in
 * `docs/dgii/formato-e-cf-v1.0.pdf`, pp. 9–10:
 * - field 20 RNCEmisor: 9 or 11 digits (`rnc`);
 * - field 21 "Nombre o Razón Social Emisor": up to 150 (`name`, the razón social);
 * - field 22 NombreComercial: up to 150, optional; `null` when there is none (`tradeName`, ADR 0112);
 * - field 24 DireccionEmisor: up to 100 (`address`);
 * - fields 25 Municipio and 26 Provincia: Tabla III codes (`municipality`, `province`).
 * Sucursal (field 23) is left out: the demo company has none (S5 of
 * odd/tasks/vista-previa-de-la-factura.md). Municipio and provincia are required here because the
 * printed invoice shows them.
 */
const companySchema = z
  .object({
    name: z.string().trim().min(1).max(150),
    tradeName: z.string().trim().min(1).max(150).nullable(),
    rnc: z.string().regex(/^(\d{9}|\d{11})$/),
    address: z.string().trim().min(1).max(100),
    municipality: z.string().refine(isMunicipalityCode),
    province: z.string().refine(isProvinceCode),
  })
  .refine((company) =>
    municipalityBelongsTo(company.province, company.municipality),
  )

export const loginResponseSchema = z.object({
  user: z.object({ name: z.string().min(1) }),
  company: companySchema,
})

export type LoginResponse = z.infer<typeof loginResponseSchema>

/**
 * The session the app keeps (cookie and store): the login answer plus the email the user signed in with,
 * already normalized by `loginSchema` (ADR 0157). The invoice draft key uses that email.
 */
export const sessionSchema = loginResponseSchema.extend({
  email: z.email(),
})

export type Session = z.infer<typeof sessionSchema>
