// Signing out deletes that user's invoice draft, so on a shared computer nobody else sees it (ADR 0147).
// The auth layer only announces who signed out (`auth:signed-out`); this layer decides what that means here.
import { browserStorage, removeDraft } from '../facturas/invoice-draft'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('auth:signed-out', (email) => {
    removeDraft(browserStorage(), email)
  })
})
