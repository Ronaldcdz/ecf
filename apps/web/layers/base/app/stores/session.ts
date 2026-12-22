import type { Session } from '@ecf/shared'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export interface SessionUser {
  name: string
  /** The email the user signed in with; the invoice draft key uses it (ADR 0157). */
  email: string
}

/** The active company: the issuer of the invoices, with the data the printed invoice shows. */
export type SessionCompany = Session['company']

// Starts signed out; the `auth` layer calls `signIn` and `signOut` (ADR 0075).
export const useSessionStore = defineStore('session', () => {
  const user = ref<SessionUser | null>(null)
  const activeCompany = ref<SessionCompany | null>(null)
  const isSignedIn = computed(() => user.value !== null)

  function signIn(session: Session) {
    user.value = { ...session.user, email: session.email }
    activeCompany.value = session.company
  }

  function signOut() {
    user.value = null
    activeCompany.value = null
  }

  return { user, activeCompany, isSignedIn, signIn, signOut }
})
