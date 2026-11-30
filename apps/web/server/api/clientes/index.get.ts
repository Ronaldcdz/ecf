// List of clients, sorted by razón social (S12, S14). The rules live in `clientesStore`.
export default defineEventHandler(async () => {
  await simulateClientesDelay()
  return clientesStore.list().body
})
