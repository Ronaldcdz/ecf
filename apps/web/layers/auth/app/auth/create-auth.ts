// The browser pieces (`request`, `cookie`, `store`) are passed in, so tests use small fakes.
import { loginSchema, sessionSchema } from '@ecf/shared'
import type { LoginInput, LoginResponse, Session } from '@ecf/shared'

export interface AuthDependencies {
  request: (credentials: LoginInput) => Promise<LoginResponse>
  cookie: {
    read: () => unknown
    write: (session: Session) => void
    clear: () => void
  }
  store: {
    signIn: (session: Session) => void
    signOut: () => void
  }
  /** Called on logout with the email of the session, so other layers clear what belongs to that user. */
  signedOut?: (email: string) => void
}

export function createAuth({
  request,
  cookie,
  store,
  signedOut = () => {},
}: AuthDependencies) {
  function keep(session: Session) {
    cookie.write(session)
    store.signIn(session)
  }

  return {
    async login(credentials: LoginInput): Promise<void> {
      const answer = await request(credentials)
      // The email as the login normalizes it (ADR 0074), so the same user always gets the same key (ADR 0157).
      keep({
        ...answer,
        email: loginSchema.shape.email.parse(credentials.email),
      })
    },

    logout(): void {
      // The cookie says who is signing out: each `useAuth()` builds its own `createAuth`, so no variable here
      // would know it.
      const saved = sessionSchema.safeParse(cookie.read())
      cookie.clear()
      store.signOut()
      if (saved.success) signedOut(saved.data.email)
    },

    restore(): void {
      const saved = cookie.read()
      if (saved === null || saved === undefined) {
        store.signOut()
        return
      }

      // A cookie that is not a valid session counts as signed out and is removed (ADR 0075).
      // A session saved before ADR 0157 has no email: it does not match and counts as signed out.
      const session = sessionSchema.safeParse(saved)
      if (session.success) {
        store.signIn(session.data)
      } else {
        cookie.clear()
        store.signOut()
      }
    },
  }
}
