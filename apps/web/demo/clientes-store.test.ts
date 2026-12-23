/**
 * The rules of the mock /api/clientes routes
 * (ADR 0092, 0097, 0098, 0111, 0112; odd/tasks/gestion-de-clientes.md S10, S12, S13, S14).
 * Every test builds its own store, so none of them sees another one's changes.
 */
import { describe, expect, it } from 'vitest'
import { clientesSchema } from '@ecf/shared'
import { createClientesStore } from './clientes-store'
import { SEED_CLIENTES } from './clientes-seed'

function freshStore() {
  return createClientesStore(SEED_CLIENTES)
}

// A new RNC that is not in the seed.
const newClient = {
  documentType: 'rnc',
  documentNumber: '130999991',
  businessName: 'Taller Nuevo SRL',
}

describe('the seed (S13, ADR 0098)', () => {
  it('has 20 clients that all pass the saved-client schema', () => {
    expect(SEED_CLIENTES).toHaveLength(20)
    expect(clientesSchema.safeParse(SEED_CLIENTES).success).toBe(true)
  })

  it('has no repeated id and no repeated document number (S10)', () => {
    expect(new Set(SEED_CLIENTES.map((c) => c.id)).size).toBe(20)
    expect(new Set(SEED_CLIENTES.map((c) => c.documentNumber)).size).toBe(20)
  })

  it('covers both document types, and clients with and without optional fields', () => {
    const types = new Set(SEED_CLIENTES.map((c) => c.documentType))
    expect(types).toEqual(new Set(['rnc', 'cedula']))
    expect(SEED_CLIENTES.some((c) => c.email === null)).toBe(true)
    expect(SEED_CLIENTES.some((c) => c.province === null)).toBe(true)
    expect(
      SEED_CLIENTES.some((c) => c.province !== null && c.municipality === null),
    ).toBe(true)
    expect(SEED_CLIENTES.some((c) => c.municipality !== null)).toBe(true)
  })
})

describe('GET: list', () => {
  it('answers 200 with the 20 seed clients', () => {
    const result = freshStore().list()
    expect(result.status).toBe(200)
    expect(result.body).toHaveLength(20)
  })

  it('sorts by razón social, A to Z, ignoring accents and case (S14)', () => {
    const names = freshStore()
      .list()
      .body.map((c) => c.businessName)
    const sorted = [...names].sort((a, b) => a.localeCompare(b, 'es'))
    expect(names).toEqual(sorted)
  })

  it('does not let the caller change the stored clients', () => {
    const store = freshStore()
    store.list().body.length = 0
    expect(store.list().body).toHaveLength(20)
  })
})

describe('POST: create (S12)', () => {
  it('answers 201 with the saved client, with a UUID id (ADR 0111)', () => {
    const result = freshStore().create(newClient)
    expect(result.status).toBe(201)
    if (result.status !== 201) return
    expect(result.body).toMatchObject(newClient)
    expect(clientesSchema.safeParse([result.body]).success).toBe(true)
  })

  it('saves empty optional fields as null (ADR 0112)', () => {
    const result = freshStore().create({
      ...newClient,
      email: '  ',
      address: '',
      province: '',
    })
    expect(result.status).toBe(201)
    if (result.status !== 201) return
    expect(result.body).toMatchObject({
      email: null,
      address: null,
      province: null,
      municipality: null,
    })
  })

  it('shows the new client in the list', () => {
    const store = freshStore()
    store.create(newClient)
    const list = store.list().body
    expect(list).toHaveLength(21)
    expect(list.some((c) => c.businessName === 'Taller Nuevo SRL')).toBe(true)
  })

  it('answers 400 with { campo: [mensajes] } when a field is wrong, and saves nothing', () => {
    const store = freshStore()
    const result = store.create({
      ...newClient,
      documentNumber: '123',
      businessName: '',
    })
    expect(result.status).toBe(400)
    expect(result.body).toEqual({
      documentNumber: ['El RNC debe tener 9 dígitos'],
      businessName: ['Escribe la razón social'],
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
        'documentType',
        'documentNumber',
        'businessName',
      ])
    },
  )

  it('checks the municipio against the provincia, like the form does (review R3)', () => {
    const result = freshStore().create({
      ...newClient,
      province: '180000',
      municipality: '320100',
    })
    expect(result.status).toBe(400)
    expect(result.body).toEqual({
      municipality: ['El municipio no pertenece a la provincia'],
    })
  })
})

describe('POST: duplicate document (S10, ADR 0092)', () => {
  const taken = SEED_CLIENTES.find((c) => c.documentType === 'rnc')!
  const takenCedula = SEED_CLIENTES.find((c) => c.documentType === 'cedula')!

  it('rejects an RNC that already exists, with the error on the document field', () => {
    const store = freshStore()
    const result = store.create({
      ...newClient,
      documentNumber: taken.documentNumber,
    })
    expect(result.status).toBe(400)
    expect(result.body).toEqual({
      documentNumber: ['Ya existe un cliente con este RNC.'],
    })
    expect(store.list().body).toHaveLength(20)
  })

  it('names the cédula when the repeated document is a cédula', () => {
    const result = freshStore().create({
      documentType: 'cedula',
      documentNumber: takenCedula.documentNumber,
      businessName: 'Otra Persona',
    })
    expect(result.status).toBe(400)
    expect(result.body).toEqual({
      documentNumber: ['Ya existe un cliente con esta cédula.'],
    })
  })

  it('compares the saved number, so spaces around it do not hide a duplicate', () => {
    const result = freshStore().create({
      ...newClient,
      documentNumber: ` ${taken.documentNumber} `,
    })
    expect(result.status).toBe(400)
  })

  it('reports a wrong document length instead of a duplicate', () => {
    const result = freshStore().create({
      ...newClient,
      documentNumber: taken.documentNumber + '1',
    })
    expect(result.body).toEqual({
      documentNumber: ['El RNC debe tener 9 dígitos'],
    })
  })
})

describe('PUT: update (S12)', () => {
  const target = SEED_CLIENTES[0]!
  const other = SEED_CLIENTES[1]!

  it('answers 200 with the changed client, keeping its id', () => {
    const store = freshStore()
    const result = store.update(target.id, {
      ...target,
      businessName: 'Nombre Cambiado SRL',
    })
    expect(result.status).toBe(200)
    if (result.status !== 200) return
    expect(result.body).toEqual({
      ...target,
      businessName: 'Nombre Cambiado SRL',
    })
    expect(
      store.list().body.find((c) => c.id === target.id)?.businessName,
    ).toBe('Nombre Cambiado SRL')
    expect(store.list().body).toHaveLength(20)
  })

  it('ignores an id sent in the body: the id comes from the URL', () => {
    const result = freshStore().update(target.id, { ...target, id: other.id })
    expect(result.status).toBe(200)
    if (result.status !== 200) return
    expect(result.body.id).toBe(target.id)
  })

  it('does not count the client’s own document as a duplicate (ADR 0092)', () => {
    const result = freshStore().update(target.id, { ...target })
    expect(result.status).toBe(200)
  })

  it('rejects another client’s document, and changes nothing', () => {
    const store = freshStore()
    const result = store.update(target.id, {
      ...target,
      documentNumber: other.documentNumber,
    })
    expect(result.status).toBe(400)
    expect(result.body).toEqual({
      documentNumber: [
        other.documentType === 'rnc'
          ? 'Ya existe un cliente con este RNC.'
          : 'Ya existe un cliente con esta cédula.',
      ],
    })
    expect(store.list().body.find((c) => c.id === target.id)).toEqual(target)
  })

  it('answers 400 with { campo: [mensajes] } when a field is wrong', () => {
    const result = freshStore().update(target.id, {
      ...target,
      email: 'correo',
    })
    expect(result.status).toBe(400)
    expect(result.body).toEqual({ email: ['Escribe un correo válido'] })
  })

  it('answers 404 with a message when the id does not exist', () => {
    const result = freshStore().update(
      '00000000-0000-4000-8000-000000000000',
      newClient,
    )
    expect(result.status).toBe(404)
    expect(result.body).toEqual({ message: 'No existe ese cliente.' })
  })

  it('answers 404 before it checks the body', () => {
    const result = freshStore().update(
      '00000000-0000-4000-8000-000000000000',
      {},
    )
    expect(result.status).toBe(404)
  })
})
