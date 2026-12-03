// Create a client (S12). 201 with the saved client, or 400 with `{ campo: [mensajes] }`.
export default defineEventHandler(async (event) => {
  // A body that is not valid JSON is read as no body at all: the store answers 400.
  const body: unknown = await readBody(event).catch(() => undefined)

  await simulateClientesDelay()

  const result = clientesStore.create(body)
  setResponseStatus(event, result.status)
  return result.body
})
