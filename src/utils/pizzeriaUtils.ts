import type { Order, OrderItem } from '../types/pizzeria'

const STORAGE_KEYS = {
  ORDERS: 'pizzeria_s123_orders_v1',
  NOTIFICATIONS: 'pizzeria_s123_notifications_v1',
  TICKETS: 'pizzeria_s123_tickets_v1',
  DRIVERS: 'pizzeria_s123_drivers_v1',
}

export function loadFromStorage<T>(key: keyof typeof STORAGE_KEYS, fallback: () => T): T {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[key])
    if (!raw) return fallback()
    return JSON.parse(raw) as T
  } catch {
    return fallback()
  }
}

export function saveToStorage<T>(key: keyof typeof STORAGE_KEYS, data: T): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(data))
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function clearDemoStorage(): void {
  try {
    Object.values(STORAGE_KEYS).forEach(k => window.localStorage.removeItem(k))
  } catch {
    // Ignore
  }
}

export function sanitizePhone10(input: string): string {
  return input.replace(/\D/g, '').slice(0, 10)
}

export function minsAgo(ts: number): string {
  const m = Math.floor((Date.now() - ts) / 60000)
  return m < 1 ? 'Ahora' : `Hace ${m} min`
}

export function formatOrderSummary(items: OrderItem[], total: number): string {
  const parts = items.map(it => {
    const extras = it.extraIngredients.length > 0
      ? ` +${it.extraIngredients.map(e => e.name).join(', ')}`
      : ''
    const removed = it.removedIngredients.length > 0
      ? ` (Sin ${it.removedIngredients.join(', ')})`
      : ''
    return `${it.qty}× ${it.name} [${it.sizeLabel} · ${it.crustLabel}${extras}${removed}]`
  })
  return `${parts.join(' + ')} · Total: $${total.toFixed(2)} MXN (Anticipo 50%: $${(total * 0.5).toFixed(2)} MXN)`
}

/**
 * [PB-06] Algoritmo de cálculo dinámico de ETA en segundos
 * Toma en cuenta:
 * - Estado actual de la orden
 * - Cantidad de pedidos activos en cocina (status === 'preparing' o 'ready')
 * - Disponibilidad de repartidores activos
 */
export function calculateDynamicEtaSeconds(
  order: Order,
  allOrders: Order[],
  availableDrivers: number,
  nowMs: number
): { remainingSeconds: number; totalEstimatedMinutes: number; breakdownText: string } {
  if (order.status === 'delivered' || order.status === 'cancelled') {
    return {
      remainingSeconds: 0,
      totalEstimatedMinutes: 0,
      breakdownText: order.status === 'delivered' ? 'Pedido entregado en domicilio' : 'Orden cancelada',
    }
  }

  const activeKitchenCount = allOrders.filter(
    o => o.validatedByCoordinator && (o.status === 'preparing' || o.status === 'ready')
  ).length

  const safeDrivers = Math.max(1, availableDrivers)
  const activeDeliveries = allOrders.filter(o => o.status === 'on_way').length

  // Base minutes by stage
  const basePrepMins = 14
  const kitchenQueueMins = Math.max(0, activeKitchenCount - 1) * 4
  const driverLoadRatio = Math.ceil((activeDeliveries + 1) / safeDrivers)
  const logisticsMins = 10 + (driverLoadRatio - 1) * 6 + Math.max(0, 3 - safeDrivers) * 3

  let targetMinutes = basePrepMins + kitchenQueueMins + logisticsMins
  let anchorTimestamp = order.createdAt

  if (order.status === 'received') {
    targetMinutes = basePrepMins + kitchenQueueMins + logisticsMins + 5 // +5 min while waiting coordinator deposit check
    anchorTimestamp = order.createdAt
  } else if (order.status === 'preparing') {
    targetMinutes = basePrepMins + kitchenQueueMins + logisticsMins
    anchorTimestamp = order.deposit.validatedAt ?? order.updatedAt
  } else if (order.status === 'ready') {
    targetMinutes = logisticsMins + 3
    anchorTimestamp = order.updatedAt
  } else if (order.status === 'on_way') {
    targetMinutes = logisticsMins
    anchorTimestamp = order.dispatchedAt ?? order.updatedAt
  }

  const elapsedSeconds = Math.max(0, Math.floor((nowMs - anchorTimestamp) / 1000))
  const totalSeconds = targetMinutes * 60
  const remainingSeconds = Math.max(45, totalSeconds - elapsedSeconds)

  const breakdownText = `Cocina activa: ${activeKitchenCount} comandas (+${kitchenQueueMins}m) · Repartidores disp.: ${availableDrivers} (${logisticsMins}m ruta)`

  return {
    remainingSeconds,
    totalEstimatedMinutes: targetMinutes,
    breakdownText,
  }
}

export function formatMmSs(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function buildGoogleMapsUrl(order: Order): string {
  const addr = order.address
  const fullQuery = addr.coordinates
    ? `${addr.street} ${addr.number}, ${addr.neighborhood} (${addr.coordinates})`
    : `${addr.street} ${addr.number}, ${addr.neighborhood}`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullQuery)}`
}

/**
 * [PB-12] Exportación CSV compatible con Excel (UTF-8 con BOM)
 */
export function exportOrdersToExcelCsv(orders: Order[]): void {
  const headers = [
    'Folio',
    'Fecha/Hora',
    'Cliente',
    'Telefono',
    'Direccion',
    'Referencias Visuales',
    'Vendedor ID',
    'Vendedor Nombre',
    'Estatus',
    'Validado Coordinador',
    'Folio Anticipo',
    'Anticipo Requerido (50%)',
    'Anticipo Pagado',
    'Total Orden (MXN)',
    'Perdida Financiera (MXN)',
    'Motivo Cancelacion / Incidencia',
  ]

  const statusLabels: Record<Order['status'], string> = {
    received: 'Recibido (Pendiente Anticipo)',
    preparing: 'En Preparacion',
    ready: 'Listo para Entrega',
    on_way: 'En Camino',
    delivered: 'Entregado (Concluido)',
    cancelled: 'Cancelado / Pedido Fantasma',
  }

  const escapeCsv = (val: string | number | boolean) => {
    const str = String(val ?? '')
    return `"${str.replace(/"/g, '""')}"`
  }

  const rows = orders.map(o => [
    o.id,
    new Date(o.createdAt).toLocaleString('es-MX'),
    o.address.fullName,
    o.address.phone,
    `${o.address.street} ${o.address.number}, ${o.address.neighborhood}`,
    o.address.visualReferences,
    o.seller.id,
    o.seller.name,
    statusLabels[o.status],
    o.validatedByCoordinator ? 'SI' : 'NO',
    o.deposit.folio || 'N/A',
    o.depositRequired.toFixed(2),
    o.deposit.amountPaid.toFixed(2),
    o.total.toFixed(2),
    o.financialLoss.toFixed(2),
    o.cancellationNotes || 'Sin incidencia',
  ])

  const csvBody = [
    headers.map(escapeCsv).join(','),
    ...rows.map(r => r.map(escapeCsv).join(',')),
  ].join('\r\n')

  const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `reporte_pizzeria_incidencias_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
