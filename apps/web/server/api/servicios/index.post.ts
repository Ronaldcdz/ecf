// Create a service (S1, S13). 201 with the saved service, or 400 with `{ campo: [mensajes] }`.
export default defineEventHandler(async (event) => {
  // A body that is not valid JSON is read as no body at all: the store answers 400.
  const body: unknown = await readBody(event).catch(() => undefined)

  await simulateServiciosDelay()

  const result = serviciosStore.create(body)
  setResponseStatus(event, result.status)
  return result.body
})
