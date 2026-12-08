// Emit an invoice (S5, S11, S14). 201 with the emitted invoice, or 400 with `{ campo: [mensajes] }`.
export default defineEventHandler(async (event) => {
  // A body that is not valid JSON is read as no body at all: the store answers 400.
  const body: unknown = await readBody(event).catch(() => undefined)

  await simulateFacturasDelay()

  const result = facturasStore.create(body)
  setResponseStatus(event, result.status)
  return result.body
})
