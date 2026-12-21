import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { loginResponseSchema, loginSchema, sessionSchema } from './login'

// Messages come from the approved login design (odd/tasks/login-con-sesion-simulada.md, L4).
const INVALID_EMAIL = 'Escribe un correo válido'
const MISSING_PASSWORD = 'Escribe tu contraseña'

function fieldErrors(input: unknown) {
  const result = loginSchema.safeParse(input)
  if (result.success) return {}
  return z.flattenError(result.error).fieldErrors
}

describe('loginSchema: email', () => {
  it('accepts a normal email and keeps it as it is', () => {
    const result = loginSchema.parse({
      email: 'demo@facturard.do',
      password: 'demo1234',
    })
    expect(result.email).toBe('demo@facturard.do')
  })

  it('removes spaces around the email (ADR 0074)', () => {
    const result = loginSchema.parse({
      email: '  demo@facturard.do  ',
      password: 'x',
    })
    expect(result.email).toBe('demo@facturard.do')
  })

  it('lowercases the email, so "Demo@FacturaRD.do" is the demo account (ADR 0074)', () => {
    const result = loginSchema.parse({
      email: 'Demo@FacturaRD.do',
      password: 'x',
    })
    expect(result.email).toBe('demo@facturard.do')
  })

  it('removes spaces first and then lowercases', () => {
    const result = loginSchema.parse({
      email: ' Demo@FacturaRD.DO ',
      password: 'x',
    })
    expect(result.email).toBe('demo@facturard.do')
  })

  it.each([
    ['empty', ''],
    ['only spaces', '   '],
    ['no @', 'correo'],
    ['no domain', 'correo@'],
    ['no name', '@facturard.do'],
    ['a space inside', 'dem o@facturard.do'],
  ])('rejects an email that is %s', (_label, email) => {
    expect(fieldErrors({ email, password: 'x' }).email).toEqual([INVALID_EMAIL])
  })
})

describe('loginSchema: password', () => {
  it('rejects an empty password', () => {
    expect(
      fieldErrors({ email: 'demo@facturard.do', password: '' }).password,
    ).toEqual([MISSING_PASSWORD])
  })

  it('keeps the spaces of the password: they can be part of it', () => {
    const result = loginSchema.parse({
      email: 'demo@facturard.do',
      password: ' a b ',
    })
    expect(result.password).toBe(' a b ')
  })

  it('accepts a password that is only spaces, because it is not empty', () => {
    const result = loginSchema.safeParse({
      email: 'demo@facturard.do',
      password: '   ',
    })
    expect(result.success).toBe(true)
  })
})

describe('loginSchema: both fields', () => {
  it('reports the email error and the password error together, each under its field', () => {
    expect(fieldErrors({ email: 'correo', password: '' })).toEqual({
      email: [INVALID_EMAIL],
      password: [MISSING_PASSWORD],
    })
  })

  it('rejects a missing field the same way as an empty one', () => {
    expect(fieldErrors({})).toEqual({
      email: [INVALID_EMAIL],
      password: [MISSING_PASSWORD],
    })
  })
})

// The active company is the issuer of the invoices: the fields the printed invoice shows
// (Informe técnico §18.2.1.B, p. 29), limited as in Formato e-CF fields 20–26, pp. 9–10.
const company = {
  name: 'Comercial Ejemplo SRL',
  tradeName: 'Comercial Ejemplo',
  rnc: '131234567',
  address: 'Av. Winston Churchill 1099',
  municipality: '010100',
  province: '010000',
}

describe('loginResponseSchema', () => {
  const session = {
    user: { name: 'Ana Pérez' },
    company,
  }

  function withCompany(changes: Record<string, unknown>) {
    return loginResponseSchema.safeParse({
      ...session,
      company: { ...company, ...changes },
    }).success
  }

  it('accepts the user and the company of the session', () => {
    expect(loginResponseSchema.parse(session)).toEqual(session)
  })

  it('accepts a company with no trade name (null, ADR 0112)', () => {
    expect(withCompany({ tradeName: null })).toBe(true)
  })

  it.each(['name', 'tradeName', 'rnc', 'address', 'municipality', 'province'])(
    'rejects a company without %s (the trade name is null when there is none)',
    (field) => {
      const rest: Record<string, unknown> = { ...company }
      delete rest[field]
      expect(
        loginResponseSchema.safeParse({ ...session, company: rest }).success,
      ).toBe(false)
    },
  )

  it.each([
    ['9 digits (RNC)', '131234567'],
    ['11 digits (cédula)', '00112345678'],
  ])('accepts an RNC of %s (Formato e-CF field 20: 9 or 11)', (_label, rnc) => {
    expect(withCompany({ rnc })).toBe(true)
  })

  it.each([
    ['8 digits', '13123456'],
    ['10 digits', '1312345678'],
    ['12 digits', '001123456789'],
    ['dashes', '1-31-23456-7'],
    ['letters', '13123456A'],
  ])('rejects an RNC with %s', (_label, rnc) => {
    expect(withCompany({ rnc })).toBe(false)
  })

  it('accepts a razón social of 150 characters and rejects 151 (field 21)', () => {
    expect(withCompany({ name: 'a'.repeat(150) })).toBe(true)
    expect(withCompany({ name: 'a'.repeat(151) })).toBe(false)
  })

  it('accepts a trade name of 150 characters and rejects 151 (field 22)', () => {
    expect(withCompany({ tradeName: 'a'.repeat(150) })).toBe(true)
    expect(withCompany({ tradeName: 'a'.repeat(151) })).toBe(false)
  })

  it('accepts an address of 100 characters and rejects 101 (field 24)', () => {
    expect(withCompany({ address: 'a'.repeat(100) })).toBe(true)
    expect(withCompany({ address: 'a'.repeat(101) })).toBe(false)
  })

  it.each(['name', 'tradeName', 'address'])('rejects an empty %s', (field) => {
    expect(withCompany({ [field]: '' })).toBe(false)
  })

  it('rejects a province that is not in Tabla III (field 26)', () => {
    expect(withCompany({ province: '990000', municipality: '990100' })).toBe(
      false,
    )
  })

  it('rejects a municipality that is not in Tabla III (field 25)', () => {
    expect(withCompany({ municipality: '019900' })).toBe(false)
  })

  it('rejects a municipality of another province: Santo Domingo Este is not in the Distrito Nacional', () => {
    expect(withCompany({ municipality: '320100' })).toBe(false)
  })

  it('rejects a response without company', () => {
    expect(loginResponseSchema.safeParse({ user: session.user }).success).toBe(
      false,
    )
  })

  it('rejects an empty user name', () => {
    expect(
      loginResponseSchema.safeParse({ ...session, user: { name: '' } }).success,
    ).toBe(false)
  })
})

describe('sessionSchema (ADR 0157)', () => {
  const answer = {
    user: { name: 'Ana Pérez' },
    company,
  }

  it('is the login answer plus the email the user signed in with', () => {
    expect(
      sessionSchema.safeParse({ ...answer, email: 'demo@facturard.do' })
        .success,
    ).toBe(true)
  })

  it('rejects a session with no email', () => {
    expect(sessionSchema.safeParse(answer).success).toBe(false)
  })

  it('rejects a session saved before the issuer fields, whose company is only a name', () => {
    expect(
      sessionSchema.safeParse({
        ...answer,
        company: { name: 'Comercial Ejemplo SRL' },
        email: 'demo@facturard.do',
      }).success,
    ).toBe(false)
  })
})
