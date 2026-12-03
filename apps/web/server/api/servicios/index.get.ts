// List of services, sorted by name (S12, S13). The rules live in `serviciosStore`.
export default defineEventHandler(async () => {
  await simulateServiciosDelay()
  return serviciosStore.list().body
})
