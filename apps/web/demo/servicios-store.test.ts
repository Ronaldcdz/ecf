/**
 * The rules of the mock /api/servicios routes
 * (ADRs 0122, 0123, 0124, 0128, 0130, 0131; odd/tasks/gestion-de-servicios.md S6, S7, S11, S12, S13).
 * Every test builds its own store, so none of them sees another one's changes.
 */
import { describe, expect, it } from 'vitest'
import { ITBIS_RATES, serviciosSchema } from '@ecf/shared'
import { createServiciosStore } from './servicios-store'
import { SEED_SERVICIOS } from './servicios-seed'

function freshStore() {
  return createServiciosStore(SEED_SERVICIOS)
}

const newService = {
  name: 'Instalación de cámaras',
  itemType: 'servicio',
  unitPrice: 4500,
  itbisRate: 1,
}

const missingId = '00000000-0000-4000-8000-000000000000'

describe('the seed (S13, ADR 0131)', () => {
  it('has 20 services that all pass the saved-service schema', () => {
    expect(SEED_SERVICIOS).toHaveLength(20)
    expect(serviciosSchema.safeParse(SEED_SERVICIOS).success).toBe(true)
  })

  it('has no repeated id', () => {
    expect(new Set(SEED_SERVICIOS.map((s) => s.id)).size).toBe(20)
  })

  it('covers the four ITBIS rates, bienes and servicios', () => {
    const rates = new Set(SEED_SERVICIOS.map((s) => s.itbisRate))
    expect(rates).toEqual(new Set(ITBIS_RATES.map((rate) => rate.code)))
    const types = new Set(SEED_SERVICIOS.map((s) => s.itemType))
    expect(types).toEqual(new Set(['bien', 'servicio']))
  })

  it('has services with and without the optional fields', () => {
    expect(SEED_SERVICIOS.some((s) => s.description === null)).toBe(true)
    expect(SEED_SERVICIOS.some((s) => s.description !== null)).toBe(true)
    expect(SEED_SERVICIOS.some((s) => s.unitOfMeasure === null)).toBe(true)
    expect(SEED_SERVICIOS.some((s) => s.unitOfMeasure !== null)).toBe(true)
  })
})

describe('GET: list', () => {
  it('answers 200 with the 20 seed services', () => {
    const result = freshStore().list()
    expect(result.status).toBe(200)
    expect(result.body).toHaveLength(20)
  })

  it('sorts by name, A to Z (S12, ADR 0130)', () => {
    const names = freshStore()
      .list()
      .body.map((s) => s.name)
    const sorted = [...names].sort((a, b) => a.localeCompare(b, 'es'))
    expect(names).toEqual(sorted)
  })

  it('does not let the caller change the stored list', () => {
    const store = freshStore()
    store.list().body.length = 0
    expect(store.list().body).toHaveLength(20)
  })

  it('does not let the caller change a stored service through the list', () => {
    const store = freshStore()
    const item = store.list().body[0]
    if (!item) throw new Error('the list is empty')
    item.unitPrice = 1
    expect(store.list().body[0]?.unitPrice).not.toBe(1)
    expect(SEED_SERVICIOS.some((s) => s.unitPrice === 1)).toBe(false)
  })
})

describe('POST: create (S1)', () => {
  it('answers 201 with the saved service, with a UUID id', () => {
    const result = freshStore().create(newService)
    expect(result.status).toBe(201)
    expect(result.body).toEqual({
      id: expect.stringMatching(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      ),
      ...newService,
      description: null,
      unitOfMeasure: null,
    })
  })

  it('does not let the caller change the stored service through the 201 body', () => {
    const store = freshStore()
    const result = store.create(newService)
    if (result.status !== 201) throw new Error('create failed')
    result.body.unitPrice = 1
    const saved = store.list().body.find((s) => s.id === result.body.id)
    expect(saved?.unitPrice).toBe(4500)
  })

  it('shows the new service in the list', () => {
    const store = freshStore()
    store.create(newService)
    const names = store.list().body.map((s) => s.name)
    expect(names).toContain('Instalación de cámaras')
    expect(names).toHaveLength(21)
  })

  it('accepts a name that already exists (S11, ADR 0128)', () => {
    const store = freshStore()
    const taken = SEED_SERVICIOS[0]?.name
    const result = store.create({ ...newService, name: taken })
    expect(result.status).toBe(201)
  })

  it('answers 400 with { campo: [mensajes] } when a field is wrong, and saves nothing', () => {
    const store = freshStore()
    const result = store.create({ ...newService, unitPrice: -1, itbisRate: 18 })
    expect(result.status).toBe(400)
    expect(result.body).toEqual({
      unitPrice: ['El precio no puede ser negativo.'],
      itbisRate: ['Elige la tasa de ITBIS.'],
    })
    expect(store.list().body).toHaveLength(20)
  })

  it.each([
    ['nothing', undefined],
    ['text', 'hola'],
    ['a list', []],
    ['null', null],
  ])(
    'answers 400 naming the required fields when the body is %s',
    (_label, body) => {
      const result = freshStore().create(body)
      expect(result.status).toBe(400)
      expect(Object.keys(result.body)).toEqual([
        'name',
        'itemType',
        'unitPrice',
        'itbisRate',
      ])
    },
  )
})

describe('PUT: update (S1)', () => {
  const first = SEED_SERVICIOS[0]
  if (!first) throw new Error('the seed is empty')

  it('answers 200 with the changed service, keeping its id', () => {
    const store = freshStore()
    const result = store.update(first.id, { ...newService, unitPrice: 5000 })
    expect(result.status).toBe(200)
    expect(result.body).toEqual({
      id: first.id,
      ...newService,
      unitPrice: 5000,
      description: null,
      unitOfMeasure: null,
    })
    const saved = store.list().body.find((s) => s.id === first.id)
    expect(saved?.unitPrice).toBe(5000)
    expect(store.list().body).toHaveLength(20)
  })

  it('does not let the caller change the stored service through the 200 body', () => {
    const store = freshStore()
    const result = store.update(first.id, newService)
    if (result.status !== 200) throw new Error('update failed')
    result.body.unitPrice = 1
    const saved = store.list().body.find((s) => s.id === first.id)
    expect(saved?.unitPrice).toBe(4500)
  })

  it('ignores an id sent in the body: the id comes from the URL', () => {
    const result = freshStore().update(first.id, {
      ...newService,
      id: missingId,
    })
    expect(result.status).toBe(200)
    expect(result.body).toMatchObject({ id: first.id })
  })

  it('answers 400 with { campo: [mensajes] } when a field is wrong, and changes nothing', () => {
    const store = freshStore()
    const result = store.update(first.id, { ...newService, name: '' })
    expect(result.status).toBe(400)
    expect(result.body).toEqual({ name: ['Escribe el nombre del servicio.'] })
    expect(store.list().body.find((s) => s.id === first.id)).toEqual(first)
  })

  it('answers 404 with a message when the id does not exist', () => {
    const result = freshStore().update(missingId, newService)
    expect(result.status).toBe(404)
    expect(result.body).toEqual({ message: 'No existe ese servicio.' })
  })

  it('answers 404 before it checks the body', () => {
    expect(freshStore().update(missingId, {}).status).toBe(404)
  })
})
