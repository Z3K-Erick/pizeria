import {
  calculateDynamicEtaSeconds,
  formatOrderSummary,
  formatMmSs,
  buildGoogleMapsUrl,
  sanitizePhone10,
  minsAgo,
} from '../utils/pizzeriaUtils'
import type { Order, OrderItem } from '../types/pizzeria'

function makeOrderItem(overrides: Partial<OrderItem> = {}): OrderItem {
  return {
    pizzaId: '1',
    name: 'Margherita Clásica',
    qty: 1,
    basePrice: 120,
    size: 'mediana',
    sizeLabel: 'Mediana',
    crust: 'tradicional',
    crustLabel: 'Masa Tradicional',
    extraIngredients: [],
    removedIngredients: [],
    unitPrice: 120,
    ...overrides,
  }
}

function makeOrder(overrides: Partial<Order> = {}): Order {
  const now = Date.now()
  return {
    id: 'PZ-100',
    items: [makeOrderItem()],
    status: 'received',
    createdAt: now,
    updatedAt: now,
    total: 120,
    depositRequired: 60,
    deposit: {
      confirmed: false,
      amountRequired: 60,
      amountPaid: 0,
      folio: '',
    },
    validatedByCoordinator: false,
    address: {
      fullName: 'Cliente Test',
      phone: '5512345678',
      street: 'Calle Test',
      number: '123',
      neighborhood: 'Colonia Test',
      visualReferences: 'Referencia visual de prueba',
      coordinates: '19.4205,-99.1682',
    },
    seller: {
      id: 'VEND-04',
      name: 'Erick G.',
      channel: 'Web / App Cliente',
    },
    payMethod: 'transfer',
    financialLoss: 0,
    ...overrides,
  }
}

describe('formatMmSs', () => {
  it('formatea 0 segundos como 00:00', () => {
    expect(formatMmSs(0)).toBe('00:00')
  })

  it('formatea 90 segundos como 01:30', () => {
    expect(formatMmSs(90)).toBe('01:30')
  })

  it('formatea 3661 segundos como 61:01', () => {
    expect(formatMmSs(3661)).toBe('61:01')
  })
})

describe('sanitizePhone10', () => {
  it('limpia un número de 10 dígitos', () => {
    expect(sanitizePhone10('5512345678')).toBe('5512345678')
  })

  it('elimina caracteres no numéricos', () => {
    expect(sanitizePhone10('55-123-456-78')).toBe('5512345678')
  })

  it('trunca a 10 dígitos si hay más', () => {
    expect(sanitizePhone10('551234567890')).toBe('5512345678')
  })
})

describe('minsAgo', () => {
  it('devuelve "Ahora" para timestamps muy recientes', () => {
    expect(minsAgo(Date.now())).toBe('Ahora')
  })

  it('devuelve "Hace 5 min" para hace 5 minutos', () => {
    expect(minsAgo(Date.now() - 5 * 60000)).toBe('Hace 5 min')
  })

  it('devuelve "Hace 60 min" para hace 60 minutos', () => {
    expect(minsAgo(Date.now() - 60 * 60000)).toBe('Hace 60 min')
  })
})

describe('buildGoogleMapsUrl', () => {
  it('construye URL con coordenadas si existen', () => {
    const order = makeOrder({
      address: {
        fullName: 'Test',
        phone: '5512345678',
        street: 'Av. Test',
        number: '123',
        neighborhood: 'Colonia Test',
        visualReferences: 'Referencia',
        coordinates: '19.4205,-99.1682',
      },
    })
    const url = buildGoogleMapsUrl(order)
    expect(url).toContain('google.com/maps')
    expect(url).toContain('19.4205%2C-99.1682')
  })

  it('construye URL sin coordenadas', () => {
    const order = makeOrder({
      address: {
        fullName: 'Test',
        phone: '5512345678',
        street: 'Av. Test',
        number: '123',
        neighborhood: 'Colonia Test',
        visualReferences: 'Referencia',
      },
    })
    const url = buildGoogleMapsUrl(order)
    expect(url).toContain('google.com/maps')
    expect(url).toContain('Av.%20Test%20123%2C%20Colonia%20Test')
  })
})

describe('formatOrderSummary', () => {
  it('formatea un resumen de orden con total y anticipo', () => {
    const order = makeOrder({
      items: [makeOrderItem({ qty: 2, unitPrice: 120 })],
      total: 240,
    })
    const summary = formatOrderSummary(order.items, order.total)
    expect(summary).toContain('2× Margherita Clásica')
    expect(summary).toContain('$240.00 MXN')
    expect(summary).toContain('Anticipo 50%: $120.00 MXN')
  })

  it('incluye extras en el resumen', () => {
    const item = makeOrderItem({
      extraIngredients: [{ id: 'ext_queso', name: 'Queso Mozzarella Extra', price: 25 }],
    })
    const summary = formatOrderSummary([item], item.unitPrice)
    expect(summary).toContain('+Queso Mozzarella Extra')
  })

  it('incluye ingredientes removidos en el resumen', () => {
    const item = makeOrderItem({
      removedIngredients: ['Aceite de oliva'],
    })
    const summary = formatOrderSummary([item], item.unitPrice)
    expect(summary).toContain('(Sin Aceite de oliva)')
  })
})

describe('calculateDynamicEtaSeconds', () => {
  it('devuelve 0 segundos para orden entregada', () => {
    const order = makeOrder({ status: 'delivered' })
    const result = calculateDynamicEtaSeconds(order, [], 2, Date.now())
    expect(result.remainingSeconds).toBe(0)
    expect(result.totalEstimatedMinutes).toBe(0)
    expect(result.breakdownText).toContain('entregado')
  })

  it('devuelve 0 segundos para orden cancelada', () => {
    const order = makeOrder({ status: 'cancelled' })
    const result = calculateDynamicEtaSeconds(order, [], 2, Date.now())
    expect(result.remainingSeconds).toBe(0)
    expect(result.breakdownText).toContain('cancelada')
  })

  it('calcula ETA para orden en preparación', () => {
    const now = Date.now()
    const order = makeOrder({
      status: 'preparing',
      deposit: {
        confirmed: true,
        amountRequired: 60,
        amountPaid: 60,
        folio: 'FOLIO-123',
        validatedBy: 'Coord.',
        validatedAt: now - 10000,
      },
    })
    const result = calculateDynamicEtaSeconds(order, [], 2, now)
    expect(result.remainingSeconds).toBeGreaterThan(0)
    expect(result.totalEstimatedMinutes).toBeGreaterThan(0)
    expect(result.breakdownText).toContain('Cocina activa')
  })

  it('calcula ETA para orden en camino', () => {
    const now = Date.now()
    const order = makeOrder({
      status: 'on_way',
      dispatchedAt: now - 30000,
    })
    const result = calculateDynamicEtaSeconds(order, [], 2, now)
    expect(result.remainingSeconds).toBeGreaterThan(0)
    expect(result.breakdownText).toContain('Repartidores disp.')
  })

  it('considera la carga de cocina en el ETA', () => {
    const now = Date.now()
    const order1 = makeOrder({ id: 'PZ-1', status: 'preparing', validatedByCoordinator: true })
    const order2 = makeOrder({ id: 'PZ-2', status: 'ready', validatedByCoordinator: true })
    const allOrders = [order1, order2]
    const result = calculateDynamicEtaSeconds(order1, allOrders, 2, now)
    expect(result.breakdownText).toContain('Cocina activa: 2 comandas')
  })

  it('usa al menos 1 repartidor aunque availableDrivers sea 0', () => {
    const order = makeOrder({ status: 'on_way' })
    const result = calculateDynamicEtaSeconds(order, [], 0, Date.now())
    expect(result.remainingSeconds).toBeGreaterThan(0)
  })
})