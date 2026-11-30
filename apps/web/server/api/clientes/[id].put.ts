// Edit a client (S12). 200 with the saved client, 400 with `{ campo: [mensajes] }`,
// or 404 when the id does not exist.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const body: unknown = await readBody(event).catch(() => undefined)

  await simulateClientesDelay()

  const result = clientesStore.update(id, body)
  setResponseStatus(event, result.status)
  return result.body
})
