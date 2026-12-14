// The DGII's answer about one invoice (ADR 0190): `{ status, messages, sequenceUsed }`, or 404 with
// `{ message }`. The detail asks it while the invoice is "en proceso" (S7).
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''

  await simulateFacturasDelay()

  const result = facturasStore.statusOf(id)
  setResponseStatus(event, result.status)
  return result.body
})
