// Edit a service (S1, S13). 200 with the saved service, 400 with `{ campo: [mensajes] }`,
// or 404 when the id does not exist.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  // A body that is not valid JSON is read as no body at all: the store answers 400.
  const body: unknown = await readBody(event).catch(() => undefined)

  await simulateServiciosDelay()

  const result = serviciosStore.update(id, body)
  setResponseStatus(event, result.status)
  return result.body
})
