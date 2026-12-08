// One emitted invoice (S5, S14). 200 with the invoice, or 404 with `{ message }`.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''

  await simulateFacturasDelay()

  const result = facturasStore.get(id)
  setResponseStatus(event, result.status)
  return result.body
})
