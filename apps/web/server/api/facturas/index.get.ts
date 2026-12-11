// One page of invoices with the filters of the query (listado S4–S9; ADR 0158). Always 200:
// invalid query values are ignored (ADR 0166). The rules live in `facturasStore`.
export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  await simulateFacturasDelay()

  return facturasStore.list(query).body
})
