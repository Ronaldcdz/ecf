import type { Session } from '@ecf/shared'
import { createAuth } from '../auth/create-auth'
import { requestLogin } from '../auth/login-request'
import { SESSION_COOKIE } from '../auth/session-cookie'

export function useAuth() {
  const store = useSessionStore()
  const nuxtApp = useNuxtApp()
  const cookie = useCookie<Session | null>(SESSION_COOKIE, {
    default: () => null,
    sameSite: 'lax',
    // No `maxAge`: the cookie lasts until the browser closes (ADR 0076).
  })

  const auth = createAuth({
    request: requestLogin,
    cookie: {
      read: () => cookie.value,
      write: (session) => {
        cookie.value = session
      },
      clear: () => {
        cookie.value = null
      },
    },
    store: {
      signIn: (session) => store.signIn(session),
      signOut: () => store.signOut(),
      email: () => store.user?.email ?? null,
    },
    // Other layers clear what belongs to the user (the facturas layer deletes the invoice draft, ADR 0147)
    // by listening to this hook, so `auth` does not depend on them.
    signedOut: (email) => {
      void nuxtApp.callHook('auth:signed-out', email)
    },
  })

  return { ...auth, isLoggedIn: computed(() => store.isSignedIn) }
}

declare module '#app' {
  interface RuntimeNuxtHooks {
    /** A user signed out; `email` says who (ADR 0157). */
    'auth:signed-out': (email: string) => void
  }
}
