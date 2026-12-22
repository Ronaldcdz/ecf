/**
 * The session flow: login, logout and restoring the session after a reload
 * (S3, S7, ADR 0069, 0075, 0076). The browser pieces (cookie, store, HTTP) are
 * replaced by small fakes, so each rule is tested on its own.
 */
import type { LoginResponse, Session } from '@ecf/shared'
import { describe, expect, it } from 'vitest'
import { AuthError } from './login-request'
import { createAuth } from './create-auth'

const credentials = { email: 'demo@facturard.do', password: 'demo1234' }
// What the login answers, and the session the app keeps: the answer plus the email (ADR 0157).
const answer: LoginResponse = {
  user: { name: 'Ana Pérez' },
  company: {
    name: 'Comercial Ejemplo SRL',
    tradeName: 'Comercial Ejemplo',
    rnc: '131234567',
    address: 'Av. Winston Churchill 1099',
    municipality: '010100',
    province: '010000',
  },
}
const session: Session = { ...answer, email: 'demo@facturard.do' }

function setup(
  options: { cookie?: unknown; request?: () => Promise<typeof answer> } = {},
) {
  const state = {
    cookie: options.cookie ?? null,
    store: null as typeof session | null,
    signedOut: [] as string[],
  }
  const auth = createAuth({
    request: options.request ?? (() => Promise.resolve(answer)),
    cookie: {
      read: () => state.cookie,
      write: (value) => {
        state.cookie = value
      },
      clear: () => {
        state.cookie = null
      },
    },
    store: {
      email: () => state.store?.email ?? null,
      signIn: (value) => {
        state.store = value
      },
      signOut: () => {
        state.store = null
      },
    },
    signedOut: (email) => {
      state.signedOut.push(email)
    },
  })
  return { auth, state }
}

describe('login', () => {
  it('keeps the session in the cookie and in the store', async () => {
    const { auth, state } = setup()

    await auth.login(credentials)

    expect(state.cookie).toEqual(session)
    expect(state.store).toEqual(session)
  })

  it('keeps the email as the login normalizes it: no spaces, lowercase (ADR 0074)', async () => {
    const { auth, state } = setup()

    await auth.login({ email: '  Demo@FacturaRD.do ', password: 'demo1234' })

    expect(state.store?.email).toBe('demo@facturard.do')
  })

  it('keeps nothing when the credentials are wrong, and passes the error on', async () => {
    const failure = new AuthError(
      'invalid-credentials',
      'Correo o contraseña incorrectos.',
    )
    const { auth, state } = setup({ request: () => Promise.reject(failure) })

    await expect(auth.login(credentials)).rejects.toBe(failure)

    expect(state.cookie).toBeNull()
    expect(state.store).toBeNull()
  })
})

describe('logout', () => {
  it('clears the cookie and the store', async () => {
    const { auth, state } = setup()
    await auth.login(credentials)

    auth.logout()

    expect(state.cookie).toBeNull()
    expect(state.store).toBeNull()
  })

  it('still tells who signed out when the cookie is already gone, from the session in the store', async () => {
    const { auth, state } = setup()
    await auth.login(credentials)
    state.cookie = null

    auth.logout()

    expect(state.signedOut).toEqual(['demo@facturard.do'])
  })

  it('tells who signed out, so the invoice draft of that user can be deleted (ADR 0147)', async () => {
    const { auth, state } = setup()
    await auth.login(credentials)

    auth.logout()

    expect(state.signedOut).toEqual(['demo@facturard.do'])
  })
})

describe('restore (after a reload)', () => {
  it('treats a session saved before ADR 0157, with no email, as signed out', () => {
    const { auth, state } = setup({ cookie: answer })

    auth.restore()

    expect(state.store).toBeNull()
    expect(state.cookie).toBeNull()
  })

  it('treats a session saved before the issuer fields (company with only a name) as signed out, and removes it', () => {
    const { auth, state } = setup({
      cookie: { ...session, company: { name: 'Comercial Ejemplo SRL' } },
    })

    auth.restore()

    expect(state.store).toBeNull()
    expect(state.cookie).toBeNull()
  })

  it('fills the store from the session in the cookie', () => {
    const { auth, state } = setup({ cookie: session })

    auth.restore()

    expect(state.store).toEqual(session)
  })

  it('leaves the store empty when there is no cookie', () => {
    const { auth, state } = setup()

    auth.restore()

    expect(state.store).toBeNull()
  })

  it('treats a cookie that does not match the session format as signed out, and removes it', () => {
    const { auth, state } = setup({ cookie: { user: 'Ana' } })

    auth.restore()

    expect(state.store).toBeNull()
    expect(state.cookie).toBeNull()
  })
})
