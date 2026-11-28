import { useState, useEffect } from 'react'
import type { ReactNode, ChangeEvent } from 'react'
import type {
  Role,
  CView,
  Pizza,
  PizzaSizeId,
  CrustId,
  Order,
  OrderStatus,
  AppNotification,
  SupportTicket,
  SellerProfile,
  CancellationReason,
} from './types/pizzeria'
import {
  PIZZAS,
  PIZZA_SIZES,
  CRUST_OPTIONS,
  EXTRA_INGREDIENTS,
  SELLERS,
  SUPPORT_AGENTS,
  getInitialOrders,
  getInitialNotifications,
  getInitialTickets,
} from './data/seedData'
import {
  loadFromStorage,
  saveToStorage,
  clearDemoStorage,
  sanitizePhone10,
  minsAgo,
  formatOrderSummary,
  calculateDynamicEtaSeconds,
  formatMmSs,
  buildGoogleMapsUrl,
  exportOrdersToExcelCsv,
} from './utils/pizzeriaUtils'

// ─── Icon Library ───────────────────────────────────────────
const ICONS: Record<string, ReactNode> = {
  home: <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>,
  menu: <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>,
  star: <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>,
  track: <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>,
  support: <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M12 1c-4.97 0-9 4.03-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2c0-3.87 3.13-7 7-7s7 3.13 7 7v2h-4v8h3c1.66 0 3-1.34 3-3v-7c0-4.97-4.03-9-9-9z"/></svg>,
  bell: <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  clock: <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5"><path d="M12 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>,
  user: <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>,
  edit: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
  close: <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
  lock: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10zm-6-3c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"/></svg>,
  map: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/></svg>,
}

function Ic({ n }: { n: string }) {
  return <>{ICONS[n]}</>
}

type AdminTab = 'validation' | 'cashbox' | 'support' | 'reports' | 'menu'

export default function App() {
  const [role, setRole] = useState<Role>('customer')
  const [cview, setCview] = useState<CView>('home')
  const [orders, setOrders] = useState<Order[]>(() => loadFromStorage('ORDERS', getInitialOrders))
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadFromStorage('NOTIFICATIONS', getInitialNotifications)
  )
  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    loadFromStorage('TICKETS', getInitialTickets)
  )
  const [availableDrivers, setAvailableDrivers] = useState<number>(() =>
    loadFromStorage('DRIVERS', () => 2)
  )

  const [activeSeller, setActiveSeller] = useState<SellerProfile>(SELLERS[0])
  const [roleSheet, setRoleSheet] = useState(false)
  const [notifSheet, setNotifSheet] = useState(false)
  const [staffLogin, setStaffLogin] = useState(false)
  const [checkoutPizza, setCheckoutPizza] = useState<Pizza | null>(null)
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null)

  const [adminTab, setAdminTab] = useState<AdminTab>('validation')
  const [kitchenTab, setKitchenTab] = useState<'preparing' | 'ready'>('preparing')
  const [driverTab, setDriverTab] = useState<'ready' | 'on_way' | 'history'>('ready')
  const [menuFilter, setMenuFilter] = useState<'all' | 'clasica' | 'especial'>('all')
  const [trackedOrderId, setTrackedOrderId] = useState<string>('PZ-103')

  // Live clock for PB-06 countdown
  const [nowMs, setNowMs] = useState<number>(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Persist to localStorage
  useEffect(() => {
    saveToStorage('ORDERS', orders)
  }, [orders])

  useEffect(() => {
    saveToStorage('NOTIFICATIONS', notifications)
  }, [notifications])

  useEffect(() => {
    saveToStorage('TICKETS', tickets)
  }, [tickets])

  useEffect(() => {
    saveToStorage('DRIVERS', availableDrivers)
  }, [availableDrivers])

  function pushNotification(n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) {
    const newNotif: AppNotification = {
      ...n,
      id: `NOT-${String(notifications.length + 1).padStart(2, '0')}-${Math.floor(Math.random() * 90 + 10)}`,
      createdAt: Date.now(),
      read: false,
    }
    setNotifications(prev => [newNotif, ...prev])
    setActiveToast(newNotif)
  }

  function handleResetDemoData() {
    clearDemoStorage()
    const freshOrders = getInitialOrders()
    const freshNotifs = getInitialNotifications()
    const freshTickets = getInitialTickets()
    setOrders(freshOrders)
    setNotifications(freshNotifs)
    setTickets(freshTickets)
    setAvailableDrivers(2)
    setTrackedOrderId('PZ-103')
    setRoleSheet(false)
    pushNotification({
      orderId: 'DEMO',
      type: 'order_received',
      channel: 'Sistema / Push',
      title: '🔄 Datos demo restablecidos',
      summary: 'Se restauraron las órdenes semilla, notificaciones, tickets de soporte y repartidores.',
    })
  }

  // [PB-01, PB-03, PB-09, PB-10, PB-11]
  function handleCreateOrder(newOrder: Order) {
    setOrders(prev => [newOrder, ...prev])
    setTrackedOrderId(newOrder.id)

    // [PB-03] Disparo automático de confirmación instantánea con folio y resumen completo
    const summaryText = formatOrderSummary(newOrder.items, newOrder.total)
    pushNotification({
      orderId: newOrder.id,
      type: 'order_received',
      channel: 'Sistema / Push',
      title: `🍕 [PB-03] Orden Recibida · Folio #${newOrder.id}`,
      summary: `${summaryText} · Cliente: ${newOrder.address.fullName} (${newOrder.address.phone}) · Vendedor: ${newOrder.seller.id} (${newOrder.seller.name}).`,
      recipientPhone: newOrder.address.phone,
    })
  }

  // [PB-02, PB-08] Confirmación de anticipo 50% por Coordinador/Admin
  function handleConfirmDeposit(
    orderId: string,
    amountPaid: number,
    folio: string,
    receiptFileName?: string
  ) {
    const target = orders.find(o => o.id === orderId)
    if (!target) return

    const now = Date.now()
    setOrders(prev =>
      prev.map(o => {
        if (o.id !== orderId) return o
        return {
          ...o,
          status: 'preparing',
          updatedAt: now,
          validatedByCoordinator: true,
          deposit: {
            confirmed: true,
            amountRequired: o.depositRequired,
            amountPaid,
            folio,
            receiptFileName,
            validatedBy: 'Lucía Flores (Coord.)',
            validatedAt: now,
          },
        }
      })
    )

    pushNotification({
      orderId,
      type: 'deposit_confirmed',
      channel: 'Bitácora Cocina',
      title: `✅ [PB-02 / PB-08] Anticipo 50% Confirmado · #${orderId}`,
      summary: `Depósito de $${amountPaid.toFixed(2)} MXN (Folio: ${folio}${receiptFileName ? ` · Archivo: ${receiptFileName}` : ''}) validado. Orden enviada a Bitácora Unificada de Cocina (En preparación).`,
      recipientPhone: target.address.phone,
    })
  }

  // [PB-02, PB-12] Marcar orden como Cancelada / Pedido Fantasma / Incidencia
  function handleCancelOrder(
    orderId: string,
    reason: CancellationReason,
    notes: string,
    customLoss?: number
  ) {
    const target = orders.find(o => o.id === orderId)
    if (!target) return

    const now = Date.now()
    const computedLoss = customLoss !== undefined ? customLoss : target.total

    setOrders(prev =>
      prev.map(o => {
        if (o.id !== orderId) return o
        return {
          ...o,
          status: 'cancelled',
          updatedAt: now,
          cancelledAt: now,
          cancellationReason: reason,
          cancellationNotes: notes,
          financialLoss: computedLoss,
        }
      })
    )

    pushNotification({
      orderId,
      type: 'order_incident',
      channel: 'Sistema / Push',
      title: `⚠️ [PB-12] Orden #${orderId} Cancelada / Fantasma`,
      summary: `Motivo: ${notes}. Pérdida financiera registrada: $${computedLoss.toFixed(2)} MXN.`,
      recipientPhone: target.address.phone,
    })
  }

  // [PB-08] Cocina marca pedido como Listo para Entrega
  function handleKitchenReady(orderId: string) {
    const now = Date.now()
    setOrders(prev =>
      prev.map(o => {
        if (o.id !== orderId) return o
        return {
          ...o,
          status: 'ready',
          updatedAt: now,
        }
      })
    )
  }

  // [PB-05] Repartidor inicia ruta -> cambia a En camino y dispara alerta Push/SMS automática
  function handleDriverStartRoute(orderId: string) {
    const target = orders.find(o => o.id === orderId)
    if (!target) return

    const now = Date.now()
    setOrders(prev =>
      prev.map(o => {
        if (o.id !== orderId) return o
        return {
          ...o,
          status: 'on_way',
          updatedAt: now,
          dispatchedAt: now,
          assignedDriverId: 'REP-01',
          assignedDriverName: 'Mateo Hernández (Moto 04)',
        }
      })
    )

    pushNotification({
      orderId,
      type: 'on_way_alert',
      channel: 'SMS / Push Cliente',
      title: `🛵 [PB-05] SMS/Push a ${target.address.phone}: ¡Pedido #${orderId} en camino!`,
      summary: `Hola ${target.address.fullName}, tu pedido #${orderId} salió hacia ${target.address.street} ${target.address.number}, ${target.address.neighborhood}. Referencia: "${target.address.visualReferences}".`,
      recipientPhone: target.address.phone,
    })
  }

  // Repartidor concluye entrega
  function handleDriverCompleteDelivery(orderId: string) {
    const target = orders.find(o => o.id === orderId)
    if (!target) return
    const now = Date.now()
    setOrders(prev =>
      prev.map(o => {
        if (o.id !== orderId) return o
        return {
          ...o,
          status: 'delivered',
          updatedAt: now,
          deliveredAt: now,
        }
      })
    )
    pushNotification({
      orderId,
      type: 'order_received',
      channel: 'SMS / Push Cliente',
      title: `🎉 Pedido #${orderId} Entregado con Éxito`,
      summary: `Entrega confirmada en ${target.address.street} ${target.address.number} para ${target.address.fullName}. ¡Buen provecho!`,
      recipientPhone: target.address.phone,
    })
  }

  // [PB-07] Crear ticket de soporte con asignación automática de agente
  function handleCreateSupportTicket(
    orderId: string,
    category: SupportTicket['category'],
    subject: string,
    description: string
  ): SupportTicket {
    const relatedOrder = orders.find(o => o.id === orderId) ?? orders[0]
    const nextNum = 301 + tickets.length
    const assignedAgent = SUPPORT_AGENTS[tickets.length % SUPPORT_AGENTS.length]
    const now = Date.now()

    const newTicket: SupportTicket = {
      id: `SUP-${nextNum}`,
      orderId: relatedOrder ? relatedOrder.id : orderId,
      customerName: relatedOrder ? relatedOrder.address.fullName : 'Cliente Domicilio',
      customerPhone: relatedOrder ? relatedOrder.address.phone : '5512345678',
      category,
      subject,
      description,
      assignedAgent,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    }

    setTickets(prev => [newTicket, ...prev])

    pushNotification({
      orderId: newTicket.orderId,
      type: 'support_update',
      channel: 'Mesa de Ayuda',
      title: `🎧 [PB-07] Ticket #${newTicket.id} Asignado`,
      summary: `Folio ${newTicket.id} para orden #${newTicket.orderId} asignado a ${assignedAgent}.`,
      recipientPhone: newTicket.customerPhone,
    })

    return newTicket
  }

  function handleRespondTicket(ticketId: string, responseText: string, resolve: boolean) {
    const now = Date.now()
    setTickets(prev =>
      prev.map(t => {
        if (t.id !== ticketId) return t
        return {
          ...t,
          adminResponse: responseText,
          status: resolve ? 'resolved' : 'in_progress',
          updatedAt: now,
        }
      })
    )
  }

  const ROLE_META: Record<Role, { name: string; label: string; badge: string }> = {
    customer: { name: 'Ana García', label: 'Cliente · Domicilio', badge: '🍕 Cliente' },
    seller: { name: `${activeSeller.id} · ${activeSeller.name}`, label: 'Vendedor Autenticado', badge: '🧾 Vendedor' },
    admin: { name: 'Lucía Flores', label: 'Admin / Coordinador', badge: '🛡️ Admin' },
    kitchen: { name: 'Carlos Reyes', label: 'Cocina · Bitácora Unificada', badge: '👨‍🍳 Cocina' },
    driver: { name: 'Mateo Hernández', label: 'Repartidor · Moto 04', badge: '🛵 Repartidor' },
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="w-full max-w-md sm:max-w-2xl lg:max-w-5xl mx-auto min-h-screen bg-masa flex flex-col relative shadow-sm border-x border-corteza/60">
      {/* ── Toast Instantáneo (PB-03 / PB-05 / PB-07) ── */}
      {activeToast && (
        <div className="no-print fixed top-16 left-1/2 -translate-x-1/2 z-[95] w-[92%] max-w-lg bg-carbon text-white rounded-2xl p-4 shadow-xl border border-ember/40 flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">🔔</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-ember text-white px-2 py-0.5 rounded-full">
                {activeToast.channel}
              </span>
              <span className="text-[11px] text-white/60 font-bold">Folio #{activeToast.orderId}</span>
            </div>
            <p className="font-bold text-sm mt-1 leading-snug">{activeToast.title}</p>
            <p className="text-xs text-white/80 mt-0.5 leading-relaxed">{activeToast.summary}</p>
          </div>
          <button
            onClick={() => setActiveToast(null)}
            className="text-white/60 hover:text-white p-1"
            aria-label="Cerrar alerta"
          >
            <Ic n="close" />
          </button>
        </div>
      )}

      {/* ── Role Switcher Sheet (5 Roles + Reset Demo) ── */}
      {roleSheet && (
        <div
          className="no-print fixed inset-0 z-[100] bg-carbon/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setRoleSheet(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 pb-8 max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-masa-dk rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-ceniza text-xs font-bold uppercase tracking-widest">Selector de Perfiles (5 Roles)</p>
                <h3 className="font-heading font-black text-carbon text-xl">Cambiar Rol Activo</h3>
              </div>
              <button onClick={() => setRoleSheet(false)} className="text-ceniza p-1">
                <Ic n="close" />
              </button>
            </div>

            {(['customer', 'seller', 'admin', 'kitchen', 'driver'] as Role[]).map(r => (
              <button
                key={r}
                onClick={() => {
                  setRole(r)
                  setRoleSheet(false)
                }}
                className={`w-full py-3.5 px-4 rounded-2xl mb-2 text-left flex items-center justify-between transition-all active:scale-95 ${
                  role === r ? 'bg-pizza text-white shadow-sm' : 'bg-masa text-carbon hover:bg-masa-dk'
                }`}
              >
                <div>
                  <p className="font-black text-sm sm:text-base">{ROLE_META[r].label}</p>
                  <p className={`text-xs font-semibold ${role === r ? 'text-white/80' : 'text-ceniza'}`}>
                    {ROLE_META[r].name}
                  </p>
                </div>
                {role === r && (
                  <span className="bg-white/20 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                    Activo
                  </span>
                )}
              </button>
            ))}

            <div className="mt-4 pt-4 border-t border-corteza flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => {
                  setRoleSheet(false)
                  setStaffLogin(true)
                }}
                className="flex-1 bg-carbon text-white py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Ic n="lock" /> Acceso con PIN Interno
              </button>
              <button
                onClick={handleResetDemoData}
                className="flex-1 bg-ember/15 text-ember border border-ember/30 py-3 px-4 rounded-xl font-black text-xs"
              >
                🔄 Restablecer datos demo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bandeja de Notificaciones Automáticas (PB-03 y PB-05) ── */}
      {notifSheet && (
        <div
          className="no-print fixed inset-0 z-[100] bg-carbon/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setNotifSheet(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 max-h-[85vh] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-corteza">
              <div>
                <p className="text-ceniza text-xs font-bold uppercase tracking-wider">Centro de Alertas [PB-03 / PB-05]</p>
                <h3 className="font-heading font-black text-carbon text-xl">Notificaciones Push / SMS</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                  className="text-xs font-black text-pizza underline"
                >
                  Marcar leídas
                </button>
                <button onClick={() => setNotifSheet(false)} className="text-ceniza p-1">
                  <Ic n="close" />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto divide-y divide-corteza my-2 flex-1">
              {notifications.length === 0 && (
                <p className="text-ceniza text-sm py-8 text-center font-semibold">Sin notificaciones registradas.</p>
              )}
              {notifications.map(n => (
                <div key={n.id} className={`py-3 px-2 ${!n.read ? 'bg-ember/5 rounded-xl' : ''}`}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-pizza uppercase">{n.channel}</span>
                    <span className="text-ceniza font-semibold">{minsAgo(n.createdAt)}</span>
                  </div>
                  <p className="font-bold text-carbon text-sm mt-0.5">{n.title}</p>
                  <p className="text-ceniza text-xs mt-1 leading-relaxed font-semibold">{n.summary}</p>
                  {n.recipientPhone && (
                    <p className="text-[11px] text-carbon/70 font-bold mt-1">
                      📱 Destinatario: +52 {n.recipientPhone} · Folio #{n.orderId}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── PIN Login Modal ── */}
      {staffLogin && (
        <StaffAuthModal
          onClose={() => setStaffLogin(false)}
          onLoginAs={r => {
            setRole(r)
            setStaffLogin(false)
          }}
        />
      )}

      {/* ── Modal de Personalización y Captura Obligatoria (PB-01, PB-09, PB-10, PB-11) ── */}
      {checkoutPizza && (
        <OrderCaptureModal
          pizza={checkoutPizza}
          role={role}
          activeSeller={activeSeller}
          onClose={() => setCheckoutPizza(null)}
          onConfirm={order => {
            handleCreateOrder(order)
          }}
          onGoToTracking={orderId => {
            setCheckoutPizza(null)
            setTrackedOrderId(orderId)
            if (role === 'customer') {
              setCview('tracking')
            }
          }}
        />
      )}

      {/* ── Header Fijo con Selector Rápido de Rol y Bandeja de Alertas ── */}
      <header
        className="no-print bg-white border-b border-corteza px-4 pb-3 flex flex-wrap items-center justify-between gap-2 sticky top-0 z-40"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top, 16px))' }}
      >
        <div className="flex gap-2.5 items-center">
          <button
            onClick={() => setRoleSheet(true)}
            className="flex items-center gap-2.5 active:opacity-70 bg-masa px-3 py-1.5 rounded-2xl border border-corteza"
          >
            <div className="w-8 h-8 rounded-full bg-pizza flex items-center justify-center text-white flex-shrink-0">
              <Ic n="user" />
            </div>
            <div className="leading-tight text-left">
              <p className="text-ceniza text-[10px] font-bold uppercase tracking-wider">{ROLE_META[role].label}</p>
              <p className="text-carbon text-xs sm:text-sm font-black truncate max-w-[140px] sm:max-w-[200px]">
                {ROLE_META[role].name} ▾
              </p>
            </div>
          </button>

          {/* Desktop/Tablet Quick Role Pills */}
          <div className="hidden md:flex items-center gap-1 bg-masa p-1 rounded-2xl border border-corteza">
            {(['customer', 'seller', 'admin', 'kitchen', 'driver'] as Role[]).map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-2.5 py-1 rounded-xl text-xs font-black transition-all ${
                  role === r ? 'bg-pizza text-white shadow-sm' : 'text-ceniza hover:text-carbon'
                }`}
              >
                {ROLE_META[r].badge}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setNotifSheet(true)
              setNotifications(prev => prev.map(n => ({ ...n, read: true })))
            }}
            className="relative bg-masa border border-corteza text-carbon p-2 rounded-xl active:scale-95"
            title="Notificaciones Push y SMS"
          >
            <Ic n="bell" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-pizza text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-700">
            ● Domicilio Activo
          </span>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 overflow-y-auto pb-28 relative">
        {role === 'customer' && (
          <>
            {cview === 'home' && (
              <HomeView
                name={ROLE_META.customer.name}
                orders={orders}
                goMenu={() => setCview('menu')}
                goTracking={id => {
                  if (id) setTrackedOrderId(id)
                  setCview('tracking')
                }}
                goSupport={() => setCview('support')}
                goLoyalty={() => setCview('loyalty')}
                onOrderPizza={p => setCheckoutPizza(p)}
              />
            )}
            {cview === 'menu' && (
              <MenuView
                pizzas={PIZZAS}
                filter={menuFilter}
                setFilter={setMenuFilter}
                onOrderPizza={p => setCheckoutPizza(p)}
              />
            )}
            {cview === 'tracking' && (
              <CustomerTrackingView
                orders={orders}
                trackedOrderId={trackedOrderId}
                setTrackedOrderId={setTrackedOrderId}
                availableDrivers={availableDrivers}
                setAvailableDrivers={setAvailableDrivers}
                nowMs={nowMs}
                onOpenSupport={() => setCview('support')}
              />
            )}
            {cview === 'support' && (
              <CustomerSupportView
                orders={orders}
                tickets={tickets}
                defaultOrderId={trackedOrderId}
                onCreateTicket={handleCreateSupportTicket}
              />
            )}
            {cview === 'loyalty' && <LoyaltyView />}
          </>
        )}

        {role === 'seller' && (
          <SellerPOSView
            pizzas={PIZZAS}
            orders={orders}
            activeSeller={activeSeller}
            setActiveSeller={setActiveSeller}
            onSelectPizza={p => setCheckoutPizza(p)}
          />
        )}

        {role === 'admin' && (
          <AdminCoordinatorPanel
            tab={adminTab}
            setTab={setAdminTab}
            pizzas={PIZZAS}
            orders={orders}
            tickets={tickets}
            availableDrivers={availableDrivers}
            setAvailableDrivers={setAvailableDrivers}
            onConfirmDeposit={handleConfirmDeposit}
            onCancelOrder={handleCancelOrder}
            onRespondTicket={handleRespondTicket}
          />
        )}

        {role === 'kitchen' && (
          <KitchenUnifiedBoard
            orders={orders}
            tab={kitchenTab}
            setTab={setKitchenTab}
            onMarkReady={handleKitchenReady}
          />
        )}

        {role === 'driver' && (
          <DriverDeliveryView
            orders={orders}
            tab={driverTab}
            setTab={setDriverTab}
            availableDrivers={availableDrivers}
            onStartRoute={handleDriverStartRoute}
            onCompleteDelivery={handleDriverCompleteDelivery}
            onReportIncident={(orderId, notes) =>
              handleCancelOrder(orderId, 'delivery_unreachable', notes)
            }
          />
        )}
      </main>

      {/* ── Bottom Nav: Cliente ── */}
      {role === 'customer' && (
        <nav
          className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md sm:max-w-2xl lg:max-w-5xl z-40 bg-white border-t border-corteza"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="flex">
            {(
              [
                ['home', 'Inicio', 'home'],
                ['menu', 'Menú', 'menu'],
                ['tracking', 'Rastreo ETA', 'track'],
                ['support', 'Soporte', 'support'],
                ['loyalty', 'Club VIP', 'star'],
              ] as [CView, string, string][]
            ).map(([v, label, icon]) => (
              <button
                key={v}
                onClick={() => setCview(v)}
                className={`flex-1 flex flex-col items-center py-2 gap-0.5 relative transition-colors active:bg-masa ${
                  cview === v ? 'text-pizza' : 'text-ceniza'
                }`}
              >
                <Ic n={icon} />
                <span className="text-[10px] font-bold">{label}</span>
                {cview === v && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-pizza rounded-full" />
                )}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* ── Bottom Bar: Vendedor ── */}
      {role === 'seller' && (
        <nav
          className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md sm:max-w-2xl lg:max-w-5xl z-40 bg-carbon px-4 py-3 flex items-center justify-between"
          style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="text-white">
            <p className="text-[10px] text-white/60 font-bold uppercase">[PB-09] Vendedor Responsable Activo</p>
            <p className="font-black text-sm">
              {activeSeller.id} · {activeSeller.name} ({activeSeller.shift})
            </p>
          </div>
          <button
            onClick={() => setCheckoutPizza(PIZZAS[0])}
            className="bg-ember text-white px-4 py-2 rounded-xl text-xs font-black active:scale-95"
          >
            + Capturar Pedido [PB-01]
          </button>
        </nav>
      )}

      {/* ── Bottom Bar: Cocina ── */}
      {role === 'kitchen' && (
        <nav
          className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md sm:max-w-2xl lg:max-w-5xl z-40 bg-carbon px-4 py-3 flex items-center justify-between"
          style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <span className="text-white font-black text-sm">Bitácora Unificada Cocina [PB-08]</span>
          <div className="flex gap-2">
            <button
              onClick={() => setKitchenTab('preparing')}
              className={`px-3 py-1 rounded-full text-xs font-black ${
                kitchenTab === 'preparing' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white/70'
              }`}
            >
              {orders.filter(o => o.validatedByCoordinator && o.status === 'preparing').length} En Prep.
            </button>
            <button
              onClick={() => setKitchenTab('ready')}
              className={`px-3 py-1 rounded-full text-xs font-black ${
                kitchenTab === 'ready' ? 'bg-green-600 text-white' : 'bg-white/10 text-white/70'
              }`}
            >
              {orders.filter(o => o.validatedByCoordinator && o.status === 'ready').length} Listos
            </button>
          </div>
        </nav>
      )}

      {/* ── Bottom Bar: Repartidor ── */}
      {role === 'driver' && (
        <nav
          className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md sm:max-w-2xl lg:max-w-5xl z-40 bg-carbon px-4 py-3 flex items-center justify-between"
          style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <span className="text-white font-black text-sm">🛵 Logística y Rutas [PB-05 / PB-11]</span>
          <div className="flex gap-2">
            <button
              onClick={() => setDriverTab('ready')}
              className={`px-3 py-1 rounded-full text-xs font-black ${
                driverTab === 'ready' ? 'bg-ember text-white' : 'bg-white/10 text-white/70'
              }`}
            >
              {orders.filter(o => o.status === 'ready').length} Por salir
            </button>
            <button
              onClick={() => setDriverTab('on_way')}
              className={`px-3 py-1 rounded-full text-xs font-black ${
                driverTab === 'on_way' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white/70'
              }`}
            >
              {orders.filter(o => o.status === 'on_way').length} En camino
            </button>
          </div>
        </nav>
      )}

      {/* ── Bottom Bar: Admin / Coordinador ── */}
      {role === 'admin' && (
        <nav
          className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md sm:max-w-2xl lg:max-w-5xl z-40 bg-pizza px-3 py-2.5"
          style={{ paddingBottom: 'calc(0.6rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="grid grid-cols-5 gap-1.5">
            {(
              [
                ['validation', 'Anticipos 50%'],
                ['cashbox', 'Caja / Vend.'],
                ['support', 'Soporte'],
                ['reports', 'Reportes PB-12'],
                ['menu', 'Menú'],
              ] as [AdminTab, string][]
            ).map(([t, l]) => (
              <button
                key={t}
                onClick={() => setAdminTab(t)}
                className={`py-2 px-1 rounded-xl text-[11px] sm:text-xs font-black transition-all truncate ${
                  adminTab === t ? 'bg-white text-pizza shadow-sm' : 'bg-pizza-dark text-white/85'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// STAFF/ADMIN PIN AUTH MODAL (Sin alert())
// ─────────────────────────────────────────────────────────────
function StaffAuthModal({
  onClose,
  onLoginAs,
}: {
  onClose: () => void
  onLoginAs: (r: Role) => void
}) {
  const [pin, setPin] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  function handleAccess() {
    if (pin === '1111') onLoginAs('seller')
    else if (pin === '1234') onLoginAs('kitchen')
    else if (pin === '5555') onLoginAs('driver')
    else if (pin === '9999') onLoginAs('admin')
    else {
      setErrorMsg('PIN inválido. Prueba: 1111 (Vendedor), 1234 (Cocina), 5555 (Repartidor) o 9999 (Admin).')
    }
  }

  return (
    <div className="no-print fixed inset-0 z-[110] bg-carbon/90 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-xs p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-ceniza">
          <Ic n="close" />
        </button>
        <div className="text-center mb-5">
          <div className="w-12 h-12 bg-carbon text-white rounded-full flex items-center justify-center mx-auto mb-3">
            <Ic n="lock" />
          </div>
          <h2 className="font-heading font-black text-carbon text-xl">Acceso de Personal</h2>
          <p className="text-ceniza text-xs mt-1 font-semibold">
            PINs: 1111 Vendedor · 1234 Cocina · 5555 Repartidor · 9999 Admin
          </p>
        </div>
        <input
          type="password"
          placeholder="PIN"
          value={pin}
          onChange={e => {
            setPin(e.target.value)
            setErrorMsg('')
          }}
          className="w-full bg-masa border border-corteza rounded-xl px-4 py-3 text-carbon font-black text-center tracking-[0.5em] mb-3 text-lg focus:outline-none focus:border-carbon"
        />
        {errorMsg && (
          <p className="text-xs font-bold text-pizza bg-pizza/10 border border-pizza/20 rounded-xl p-2.5 mb-3 text-center">
            {errorMsg}
          </p>
        )}
        <button
          onClick={handleAccess}
          className="w-full bg-carbon text-white py-3.5 rounded-xl font-black text-base shadow-sm active:scale-95 transition-transform"
        >
          Autenticar Perfil
        </button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// [PB-01, PB-02, PB-03, PB-09, PB-10, PB-11]
// MODAL DE PERSONALIZACIÓN INTERACTIVA Y CAPTURA OBLIGATORIA
// ─────────────────────────────────────────────────────────────
function OrderCaptureModal({
  pizza,
  role,
  activeSeller,
  onClose,
  onConfirm,
  onGoToTracking,
}: {
  pizza: Pizza
  role: Role
  activeSeller: SellerProfile
  onClose: () => void
  onConfirm: (o: Order) => void
  onGoToTracking: (orderId: string) => void
}) {
  const [qty, setQty] = useState(1)
  // [PB-10] Selección obligatoria de tamaño (inicia vacía para demostrar bloqueo o preseleccionable)
  const [selectedSize, setSelectedSize] = useState<PizzaSizeId | ''>('mediana')
  const [selectedCrust, setSelectedCrust] = useState<CrustId>('tradicional')
  const [extraIds, setExtraIds] = useState<string[]>([])
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([])

  // [PB-01 + PB-11] Campos obligatorios de captura digital y domicilio
  const [fullName, setFullName] = useState(role === 'customer' ? 'Ana García' : '')
  const [phone, setPhone] = useState(role === 'customer' ? '5587654321' : '')
  const [street, setStreet] = useState(role === 'customer' ? 'Calle Durango' : '')
  const [number, setNumber] = useState(role === 'customer' ? '218 Int. 4' : '')
  const [neighborhood, setNeighborhood] = useState(role === 'customer' ? 'Col. Roma Norte' : '')
  const [visualReferences, setVisualReferences] = useState(
    role === 'customer'
      ? 'Edificio de ladrillo rojo con balcones blancos y macetas verdes, esquina con Valladolid.'
      : ''
  )
  const [payMethod, setPayMethod] = useState<'transfer' | 'card' | 'cash_deposit'>('transfer')
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null)

  const sizeObj = PIZZA_SIZES.find(s => s.id === selectedSize)
  const crustObj = CRUST_OPTIONS.find(c => c.id === selectedCrust) ?? CRUST_OPTIONS[0]
  const chosenExtras = EXTRA_INGREDIENTS.filter(e => extraIds.includes(e.id))

  const extrasTotal = chosenExtras.reduce((sum, item) => sum + item.price, 0)
  const unitPrice = pizza.price + (sizeObj ? sizeObj.priceModifier : 0) + crustObj.priceModifier + extrasTotal
  const total = unitPrice * qty
  // [PB-02] Cálculo automático del 50% de anticipo
  const depositRequired = Number((total * 0.5).toFixed(2))

  // [PB-01] Validación estricta
  const isPhoneValid = phone.length === 10
  const isNameValid = fullName.trim().length >= 3
  const isStreetValid = street.trim().length >= 3
  const isNumberValid = number.trim().length >= 1
  const isNeighborhoodValid = neighborhood.trim().length >= 3
  const isReferencesValid = visualReferences.trim().length >= 10
  const isSizeValid = selectedSize !== ''

  const missingFields: string[] = []
  if (!isSizeValid) missingFields.push('Seleccionar tamaño de pizza')
  if (!isNameValid) missingFields.push('Nombre completo')
  if (!isPhoneValid) missingFields.push(`Teléfono exacto de 10 dígitos (${phone.length}/10)`)
  if (!isStreetValid) missingFields.push('Calle')
  if (!isNumberValid) missingFields.push('Número exterior/interior')
  if (!isNeighborhoodValid) missingFields.push('Colonia')
  if (!isReferencesValid) missingFields.push('Referencias visuales de la casa (mín. 10 caracteres)')

  const canSubmit = missingFields.length === 0

  function toggleExtra(id: string) {
    setExtraIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  function toggleRemovedBase(ingName: string) {
    setRemovedIngredients(prev =>
      prev.includes(ingName) ? prev.filter(x => x !== ingName) : [...prev, ingName]
    )
  }

  function handleSubmit() {
    if (!canSubmit || !sizeObj) return

    const now = Date.now()
    const folioNum = Math.floor(105 + Math.random() * 890)
    const sellerInfo =
      role === 'seller'
        ? {
            id: activeSeller.id,
            name: activeSeller.name,
            channel: 'Mostrador / Teléfono' as const,
          }
        : {
            id: 'WEB-CLI',
            name: 'Portal Cliente Directo',
            channel: 'Web / App Cliente' as const,
          }

    const newOrder: Order = {
      id: `PZ-${folioNum}`,
      items: [
        {
          pizzaId: pizza.id,
          name: pizza.name,
          qty,
          basePrice: pizza.price,
          size: sizeObj.id,
          sizeLabel: sizeObj.label,
          crust: crustObj.id,
          crustLabel: crustObj.label,
          extraIngredients: chosenExtras,
          removedIngredients,
          unitPrice,
        },
      ],
      status: 'received',
      createdAt: now,
      updatedAt: now,
      total,
      depositRequired,
      deposit: {
        confirmed: false,
        amountRequired: depositRequired,
        amountPaid: 0,
        folio: '',
      },
      validatedByCoordinator: false,
      address: {
        fullName: fullName.trim(),
        phone,
        street: street.trim(),
        number: number.trim(),
        neighborhood: neighborhood.trim(),
        visualReferences: visualReferences.trim(),
      },
      seller: sellerInfo,
      payMethod,
      financialLoss: 0,
    }

    onConfirm(newOrder)
    setCreatedOrder(newOrder)
  }

  if (createdOrder) {
    return (
      <div className="no-print fixed inset-0 z-[80] bg-carbon/90 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl w-full max-w-md p-6 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-3xl mb-3">
            ✅
          </div>
          <span className="text-[11px] font-black uppercase tracking-wider bg-ember/15 text-ember px-3 py-1 rounded-full">
            [PB-03] Confirmación Automática Emitida
          </span>
          <h2 className="font-heading font-black text-carbon text-2xl mt-2">
            Folio #{createdOrder.id} Registrado
          </h2>
          <p className="text-ceniza text-xs font-semibold mt-1">
            Registrado por: <span className="text-carbon font-black">{createdOrder.seller.id} · {createdOrder.seller.name}</span>
          </p>

          <div className="w-full bg-masa border border-corteza rounded-2xl p-4 my-4 text-left text-xs space-y-1.5">
            <p className="font-black text-carbon text-sm">Resumen del Pedido:</p>
            {createdOrder.items.map((it, idx) => (
              <div key={idx} className="text-carbon font-semibold">
                <p>
                  <span className="text-pizza font-black">{it.qty}× {it.name}</span> ({it.sizeLabel} · {it.crustLabel})
                </p>
                {it.extraIngredients.length > 0 && (
                  <p className="text-green-700 text-[11px]">
                    + Extras: {it.extraIngredients.map(e => `${e.name} (+$${e.price})`).join(', ')}
                  </p>
                )}
                {it.removedIngredients.length > 0 && (
                  <p className="text-pizza text-[11px]">
                    − Sin: {it.removedIngredients.join(', ')}
                  </p>
                )}
              </div>
            ))}
            <div className="border-t border-corteza pt-2 mt-2 flex justify-between font-bold text-carbon">
              <span>Total de la Orden:</span>
              <span className="text-base font-black">${createdOrder.total.toFixed(2)} MXN</span>
            </div>
            <div className="flex justify-between font-black text-pizza bg-pizza/10 px-2.5 py-1.5 rounded-xl">
              <span>Anticipo 50% Requerido [PB-02]:</span>
              <span>${createdOrder.depositRequired.toFixed(2)} MXN</span>
            </div>
            <p className="text-[11px] text-ceniza pt-1">
              📍 <strong>Entrega:</strong> {createdOrder.address.street} {createdOrder.address.number}, {createdOrder.address.neighborhood}
            </p>
            <p className="text-[11px] text-ceniza">
              🏠 <strong>Ref. Visual [PB-11]:</strong> {createdOrder.address.visualReferences}
            </p>
          </div>

          <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5 mb-4 font-semibold">
            🔒 <strong>Control [PB-02 / PB-08]:</strong> La orden se encuentra en estado <strong>Recibido</strong>. Pasará a la Bitácora de Cocina en cuanto el Coordinador valide el anticipo del 50%.
          </p>

          <div className="flex gap-2 w-full">
            <button
              onClick={() => onGoToTracking(createdOrder.id)}
              className="flex-1 bg-pizza text-white py-3.5 rounded-xl font-black text-sm active:scale-95 transition-transform"
            >
              Ver Rastreo y ETA [PB-04]
            </button>
            <button
              onClick={onClose}
              className="px-4 py-3.5 rounded-xl border border-corteza text-carbon font-bold text-sm"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="no-print fixed inset-0 z-[75] bg-carbon/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-2xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-corteza flex items-center justify-between bg-masa">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-pizza">
              [PB-01 · PB-10 · PB-11] Captura Digital Obligatoria
            </span>
            <h2 className="font-heading font-black text-carbon text-xl">Personalizar y Registrar Pedido</h2>
          </div>
          <button onClick={onClose} className="text-carbon bg-white rounded-full p-1.5 shadow-sm">
            <Ic n="close" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6 flex-1">
          {/* Pizza Header + Qty */}
          <div className="flex gap-4 items-center bg-masa p-3.5 rounded-2xl border border-corteza">
            <img
              src={pizza.photo}
              alt={pizza.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-masa-dk shadow-sm flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-carbon text-lg leading-tight">{pizza.name}</h3>
                <span className="text-pizza font-black text-lg">${unitPrice} c/u</span>
              </div>
              <p className="text-ceniza text-xs mt-1 line-clamp-2 font-semibold">{pizza.description}</p>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-3 bg-masa-dk rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-lg bg-white text-carbon flex items-center justify-center font-black text-base shadow-sm"
                  >
                    −
                  </button>
                  <span className="font-black text-carbon w-5 text-center text-sm">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty(q => q + 1)}
                    className="w-7 h-7 rounded-lg bg-pizza text-white flex items-center justify-center font-black text-base shadow-sm"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs font-bold text-ceniza">Base: ${pizza.price} MXN</span>
              </div>
            </div>
          </div>

          {/* [PB-09] Vendedor responsable badge */}
          <div className="bg-carbon text-white px-4 py-2.5 rounded-2xl flex items-center justify-between text-xs">
            <div>
              <span className="text-white/60 font-bold uppercase">[PB-09] Firma de Registro: </span>
              <span className="font-black text-ember">
                {role === 'seller' ? `${activeSeller.id} · ${activeSeller.name}` : 'WEB-CLI · Portal Cliente Directo'}
              </span>
            </div>
            <span className="bg-white/15 px-2.5 py-0.5 rounded-full font-bold text-[11px]">
              {role === 'seller' ? 'Mostrador / Teléfono' : 'Autocaptura Cliente'}
            </span>
          </div>

          {/* [PB-10] 1. Selección obligatoria de tamaño */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold text-carbon text-sm">
                1. Tamaño de Pizza <span className="text-pizza">* (Obligatorio PB-10)</span>
              </label>
              <button
                type="button"
                onClick={() => setSelectedSize('')}
                className="text-[11px] text-ceniza underline font-semibold"
              >
                Limpiar selección
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {PIZZA_SIZES.map(sz => {
                const active = selectedSize === sz.id
                return (
                  <button
                    type="button"
                    key={sz.id}
                    onClick={() => setSelectedSize(sz.id)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all ${
                      active ? 'border-pizza bg-pizza/5 shadow-sm' : 'border-corteza bg-white'
                    }`}
                  >
                    <p className={`font-black text-sm ${active ? 'text-pizza' : 'text-carbon'}`}>{sz.label}</p>
                    <p className="text-[11px] text-ceniza font-semibold">
                      {sz.diameter} · {sz.slices}
                    </p>
                    <p className="text-xs font-black text-carbon mt-1">
                      {sz.priceModifier === 0 ? 'Precio base' : `+$${sz.priceModifier} MXN`}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* [PB-10] 2. Variante de Masa / Orilla */}
          <div>
            <label className="block font-bold text-carbon text-sm mb-2">
              2. Variante de Masa y Orilla <span className="text-ceniza text-xs font-semibold">[PB-10]</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {CRUST_OPTIONS.map(cr => {
                const active = selectedCrust === cr.id
                return (
                  <button
                    type="button"
                    key={cr.id}
                    onClick={() => setSelectedCrust(cr.id)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all ${
                      active ? 'border-pizza bg-pizza/5' : 'border-corteza bg-white'
                    }`}
                  >
                    <p className={`font-bold text-xs leading-snug ${active ? 'text-pizza' : 'text-carbon'}`}>
                      {cr.label}
                    </p>
                    <p className="text-xs font-black text-ceniza mt-1">
                      {cr.priceModifier === 0 ? 'Incluida' : `+$${cr.priceModifier} MXN`}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* [PB-10] 3. Ingredientes Base (Quitar sin costo) y Extras (Con costo) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-masa p-3.5 rounded-2xl border border-corteza">
              <p className="font-bold text-carbon text-xs uppercase tracking-wider mb-2">
                Ingredientes Base (Toca para quitar)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {pizza.defaultIngredients.map(ing => {
                  const isRemoved = removedIngredients.includes(ing)
                  return (
                    <button
                      type="button"
                      key={ing}
                      onClick={() => toggleRemovedBase(ing)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        isRemoved
                          ? 'bg-pizza/10 border-pizza text-pizza line-through'
                          : 'bg-white border-corteza text-carbon'
                      }`}
                    >
                      {isRemoved ? `Sin ${ing}` : `✓ ${ing}`}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="bg-masa p-3.5 rounded-2xl border border-corteza">
              <p className="font-bold text-carbon text-xs uppercase tracking-wider mb-2">
                Ingredientes Extra (+Costo)
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {EXTRA_INGREDIENTS.map(ext => {
                  const isAdded = extraIds.includes(ext.id)
                  return (
                    <button
                      type="button"
                      key={ext.id}
                      onClick={() => toggleExtra(ext.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center justify-between transition-all ${
                        isAdded ? 'bg-pizza text-white border-pizza' : 'bg-white border-corteza text-carbon'
                      }`}
                    >
                      <span>{ext.name}</span>
                      <span className="font-black">+${ext.price}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* [PB-01 & PB-11] Formulario Obligatorio de Cliente y Domicilio */}
          <div className="bg-masa-dk/35 p-4 rounded-2xl border border-corteza space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-carbon text-base">
                3. Datos Obligatorios de Entrega a Domicilio
              </h3>
              <span className="text-[10px] font-black bg-carbon text-white px-2 py-0.5 rounded-full">
                PB-01 / PB-11
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-carbon mb-1">
                  Nombre completo del cliente <span className="text-pizza">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ej. Roberto Méndez"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className={`w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-carbon font-bold focus:outline-none ${
                    isNameValid ? 'border-corteza focus:border-pizza' : 'border-pizza bg-pizza/5'
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-carbon">
                    Teléfono (10 dígitos) <span className="text-pizza">*</span>
                  </label>
                  <span
                    className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                      isPhoneValid ? 'bg-green-100 text-green-700' : 'bg-pizza/15 text-pizza'
                    }`}
                  >
                    {phone.length}/10 dígitos
                  </span>
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="Ej. 5541239876"
                  value={phone}
                  onChange={e => setPhone(sanitizePhone10(e.target.value))}
                  className={`w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-carbon font-bold focus:outline-none ${
                    isPhoneValid ? 'border-corteza focus:border-pizza' : 'border-pizza bg-pizza/5'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-carbon mb-1">
                  Calle <span className="text-pizza">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ej. Av. Jacarandas"
                  value={street}
                  onChange={e => setStreet(e.target.value)}
                  className={`w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-carbon font-bold focus:outline-none ${
                    isStreetValid ? 'border-corteza focus:border-pizza' : 'border-pizza bg-pizza/5'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-carbon mb-1">
                  Número Ext / Int <span className="text-pizza">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ej. 412 Int 2"
                  value={number}
                  onChange={e => setNumber(e.target.value)}
                  className={`w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-carbon font-bold focus:outline-none ${
                    isNumberValid ? 'border-corteza focus:border-pizza' : 'border-pizza bg-pizza/5'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-carbon mb-1">
                  Colonia <span className="text-pizza">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ej. Col. Del Valle"
                  value={neighborhood}
                  onChange={e => setNeighborhood(e.target.value)}
                  className={`w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm text-carbon font-bold focus:outline-none ${
                    isNeighborhoodValid ? 'border-corteza focus:border-pizza' : 'border-pizza bg-pizza/5'
                  }`}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-carbon">
                  Referencias visuales de la casa (fachada, color, portón, entre calles) <span className="text-pizza">* [PB-11]</span>
                </label>
              </div>
              <textarea
                rows={2}
                placeholder="Ej. Casa color terracota de 2 pisos, portón negro de herrería, frente a parque lineal..."
                value={visualReferences}
                onChange={e => setVisualReferences(e.target.value)}
                className={`w-full bg-white border rounded-xl px-3.5 py-2 text-sm text-carbon font-semibold focus:outline-none ${
                  isReferencesValid ? 'border-corteza focus:border-pizza' : 'border-pizza bg-pizza/5'
                }`}
              />
            </div>
          </div>

          {/* [PB-02] Resumen Financiero y Anticipo 50% */}
          <div className="bg-white border-2 border-pizza/30 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ceniza uppercase">Método para Anticipo del 50% [PB-02]</span>
              <div className="flex gap-1.5">
                {(
                  [
                    ['transfer', 'SPEI / Transferencia'],
                    ['card', 'Link Tarjeta'],
                    ['cash_deposit', 'Depósito OXXO'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setPayMethod(m)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black border ${
                      payMethod === m ? 'bg-pizza text-white border-pizza' : 'bg-masa text-ceniza border-corteza'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-corteza pt-2.5">
              <div>
                <p className="text-xs text-ceniza font-bold">Total calculado en tiempo real:</p>
                <p className="font-heading font-black text-carbon text-2xl">${total.toFixed(2)} MXN</p>
              </div>
              <div className="text-right bg-ember/10 border border-ember/30 px-3.5 py-2 rounded-xl">
                <p className="text-[11px] font-black text-ember uppercase">Anticipo 50% Obligatorio</p>
                <p className="font-heading font-black text-pizza text-xl">${depositRequired.toFixed(2)} MXN</p>
              </div>
            </div>
          </div>

          {/* Checklist de bloqueo [PB-01] */}
          {!canSubmit && (
            <div className="bg-pizza/10 border border-pizza/25 rounded-2xl p-3.5 text-xs text-pizza">
              <p className="font-black mb-1">
                🔒 Botón bloqueado [PB-01]: Completa los siguientes campos obligatorios para enviar a cocina:
              </p>
              <ul className="list-disc list-inside font-semibold space-y-0.5">
                {missingFields.map(f => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleSubmit}
            className={`w-full py-4 rounded-xl font-black text-base sm:text-lg transition-all shadow-sm ${
              canSubmit
                ? 'bg-pizza text-white active:scale-95 cursor-pointer'
                : 'bg-corteza text-ceniza cursor-not-allowed opacity-70'
            }`}
          >
            {canSubmit
              ? `Enviar a cocina (Anticipo 50%: $${depositRequired.toFixed(2)} MXN)`
              : 'Completa los datos obligatorios para Enviar a cocina'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// HOME VIEW (Cliente)
// ─────────────────────────────────────────────────────────────
function HomeView({
  name,
  orders,
  goMenu,
  goTracking,
  goSupport,
  goLoyalty,
  onOrderPizza,
}: {
  name: string
  orders: Order[]
  goMenu: () => void
  goTracking: (orderId?: string) => void
  goSupport: () => void
  goLoyalty: () => void
  onOrderPizza: (p: Pizza) => void
}) {
  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled')

  return (
    <div>
      {/* Hero */}
      <div className="relative h-56 sm:h-64 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1000&h=500&fit=crop&auto=format"
          alt="Pizza al horno"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-carbon/80 via-carbon/30 to-transparent" />
        <div className="absolute bottom-0 left-0 p-5 sm:p-6">
          <p className="text-white/80 text-xs sm:text-sm font-bold">
            Hola de nuevo, {name} 👋 · Servicio a Domicilio Validado
          </p>
          <h1 className="font-heading font-black text-white text-3xl sm:text-4xl leading-tight">
            ¿Qué pizza artesanal
            <br />
            pediremos hoy?
          </h1>
        </div>
      </div>

      {/* Active Order Live Banner [PB-04 / PB-06] */}
      {activeOrders.length > 0 && (
        <div className="px-4 mt-4">
          <div className="bg-carbon text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-ember text-white px-2.5 py-0.5 rounded-full">
                Rastreo en Vivo [PB-04 / PB-06]
              </span>
              <p className="font-heading font-bold text-lg mt-1">
                Tienes {activeOrders.length} pedido(s) activo(s) en curso
              </p>
              <p className="text-white/75 text-xs font-semibold">
                Último folio: #{activeOrders[0].id} ({activeOrders[0].address.fullName})
              </p>
            </div>
            <button
              onClick={() => goTracking(activeOrders[0].id)}
              className="bg-pizza text-white px-4 py-2.5 rounded-xl font-black text-xs active:scale-95 whitespace-nowrap"
            >
              Ver Estatus y Temporizador ETA →
            </button>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="px-4 mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={goMenu}
          className="bg-pizza text-white rounded-2xl p-4 flex flex-col gap-1 text-left shadow-sm active:scale-95 transition-transform"
        >
          <span className="text-2xl">🍕</span>
          <span className="font-black text-sm sm:text-base">Menú Personalizable</span>
          <span className="text-white/75 text-xs">Tamaños e ingredientes [PB-10]</span>
        </button>
        <button
          onClick={() => goTracking()}
          className="bg-ember text-white rounded-2xl p-4 flex flex-col gap-1 text-left shadow-sm active:scale-95 transition-transform"
        >
          <span className="text-2xl">⏱️</span>
          <span className="font-black text-sm sm:text-base">Rastreo y ETA</span>
          <span className="text-white/75 text-xs">Temporizador en vivo [PB-04/06]</span>
        </button>
        <button
          onClick={goSupport}
          className="bg-white border border-corteza text-carbon rounded-2xl p-4 flex flex-col gap-1 text-left shadow-sm active:scale-95 transition-transform"
        >
          <span className="text-2xl">🎧</span>
          <span className="font-black text-sm sm:text-base">Mesa de Ayuda</span>
          <span className="text-ceniza text-xs">Soporte por demoras [PB-07]</span>
        </button>
        <button
          onClick={goLoyalty}
          className="bg-white border border-corteza text-carbon rounded-2xl p-4 flex flex-col gap-1 text-left shadow-sm active:scale-95 transition-transform"
        >
          <span className="text-2xl">⭐</span>
          <span className="font-black text-sm sm:text-base">Club VIP</span>
          <span className="text-ceniza text-xs">340 pts acumulados</span>
        </button>
      </div>

      {/* Catalog Preview - Responsive Grid */}
      <div className="mt-6 px-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading font-bold text-carbon text-xl">Las Favoritas del Horno</h2>
          <button onClick={goMenu} className="text-pizza text-sm font-black">
            Ver catálogo completo →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {PIZZAS.map(p => (
            <div
              key={p.id}
              onClick={() => onOrderPizza(p)}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-corteza active:scale-95 transition-transform cursor-pointer flex flex-col"
            >
              <div className="relative">
                <img src={p.photo} alt={p.name} className="w-full h-36 object-cover bg-masa-dk" />
                {p.tag && (
                  <span className="absolute top-2.5 left-2.5 bg-pizza text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow-sm">
                    {p.tag}
                  </span>
                )}
                <div className="absolute bottom-2.5 right-2.5 bg-pizza px-3 py-1 rounded-full flex items-center justify-center text-white font-black text-xs shadow-md">
                  Personalizar +
                </div>
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="font-bold text-carbon text-base leading-tight">{p.name}</p>
                  <p className="text-ceniza text-xs mt-1 line-clamp-2 font-semibold">{p.description}</p>
                </div>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-pizza font-black text-base">Desde ${p.price}</span>
                  <span className="text-[11px] text-ceniza font-bold">Anticipo 50%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MENU VIEW (Catálogo Responsivo con Personalizador PB-10)
// ─────────────────────────────────────────────────────────────
function MenuView({
  pizzas,
  filter,
  setFilter,
  onOrderPizza,
}: {
  pizzas: Pizza[]
  filter: 'all' | 'clasica' | 'especial'
  setFilter: (f: 'all' | 'clasica' | 'especial') => void
  onOrderPizza: (p: Pizza) => void
}) {
  const shown = pizzas.filter(p => filter === 'all' || p.category === filter)

  return (
    <div>
      <div className="mx-4 mt-4 bg-ember/10 border border-ember/25 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xl">🍕</span>
          <div>
            <p className="font-bold text-carbon text-sm">Menú Interactivo de Variantes e Ingredientes [PB-10]</p>
            <p className="text-ceniza text-xs font-semibold">
              Elige tamaño obligatorio (Individual, Mediana o Familiar), tipo de orilla y personaliza ingredientes.
            </p>
          </div>
        </div>
        <span className="text-xs font-black text-ember bg-white px-3 py-1 rounded-full border border-ember/20 self-start sm:self-center">
          Anticipo 50% [PB-02]
        </span>
      </div>

      <div className="flex gap-2 px-4 mt-4 overflow-x-auto pb-1">
        {(
          [
            ['all', 'Todas las Pizzas 🍕'],
            ['clasica', 'Clásicas Artesanales'],
            ['especial', 'Especiales del Chef'],
          ] as const
        ).map(([v, l]) => (
          <button
            key={v}
            onClick={() => setFilter(v)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all active:scale-95 ${
              filter === v ? 'bg-pizza text-white shadow-sm' : 'bg-white border border-corteza text-ceniza'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="px-4 mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-4">
        {shown.map(p => (
          <div
            key={p.id}
            onClick={() => onOrderPizza(p)}
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-corteza cursor-pointer active:scale-[0.98] transition-transform flex flex-col"
          >
            <div className="relative">
              <img src={p.photo} alt={p.name} className="w-full h-44 object-cover bg-masa-dk" />
              {p.tag && (
                <span className="absolute top-3 left-3 bg-pizza text-white text-xs font-black px-3 py-1.5 rounded-full shadow-sm">
                  {p.tag}
                </span>
              )}
              <div className="absolute bottom-3 right-3 bg-pizza px-4 py-2 rounded-xl text-white font-black shadow-md flex gap-2 items-center text-sm">
                <span>Personalizar y Pedir</span>
                <span className="bg-white/20 px-2 py-0.5 rounded-lg">${p.price}</span>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-heading font-bold text-carbon text-lg leading-snug">{p.name}</h3>
                <p className="text-ceniza text-sm mt-1 leading-relaxed font-semibold">{p.description}</p>
              </div>
              <div className="mt-3 pt-3 border-t border-corteza flex flex-wrap gap-1">
                {p.defaultIngredients.map(ing => (
                  <span
                    key={ing}
                    className="text-[11px] bg-masa text-ceniza font-bold px-2 py-0.5 rounded-lg border border-corteza"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// [PB-04, PB-05, PB-06, PB-07]
// PANEL DE RASTREO DE ESTATUS Y TEMPORIZADOR ETA DINÁMICO
// ─────────────────────────────────────────────────────────────
function CustomerTrackingView({
  orders,
  trackedOrderId,
  setTrackedOrderId,
  availableDrivers,
  setAvailableDrivers,
  nowMs,
  onOpenSupport,
}: {
  orders: Order[]
  trackedOrderId: string
  setTrackedOrderId: (id: string) => void
  availableDrivers: number
  setAvailableDrivers: (n: number) => void
  nowMs: number
  onOpenSupport: () => void
}) {
  const selectedOrder = orders.find(o => o.id === trackedOrderId) ?? orders[0]

  if (!selectedOrder) {
    return (
      <div className="p-8 text-center">
        <p className="text-ceniza font-bold">No hay pedidos registrados aún.</p>
      </div>
    )
  }

  const etaData = calculateDynamicEtaSeconds(selectedOrder, orders, availableDrivers, nowMs)

  // [PB-04] Estados claros: Recibido -> En preparación -> En camino (+ Entregado)
  const STEPS: { key: OrderStatus; title: string; desc: string; icon: string }[] = [
    {
      key: 'received',
      title: '1. Recibido',
      desc: selectedOrder.validatedByCoordinator
        ? `Anticipo 50% confirmado ($${selectedOrder.deposit.amountPaid} MXN)`
        : `Pendiente validación de anticipo 50% ($${selectedOrder.depositRequired.toFixed(2)} MXN)`,
      icon: '🧾',
    },
    {
      key: 'preparing',
      title: '2. En preparación',
      desc:
        selectedOrder.status === 'ready'
          ? 'Pizza horneada y empacada en mostrador de despacho'
          : 'En horno de piedra dentro de la Bitácora Unificada de Cocina',
      icon: '👨‍🍳',
    },
    {
      key: 'on_way',
      title: '3. En camino',
      desc: selectedOrder.assignedDriverName
        ? `Repartidor en ruta: ${selectedOrder.assignedDriverName}`
        : 'Asignando unidad de reparto a domicilio',
      icon: '🛵',
    },
    {
      key: 'delivered',
      title: '4. Entregado',
      desc: 'Pedido entregado en domicilio del cliente',
      icon: '🍕',
    },
  ]

  const rankMap: Record<OrderStatus, number> = {
    received: 1,
    preparing: 2,
    ready: 2,
    on_way: 3,
    delivered: 4,
    cancelled: 0,
  }
  const currentRank = rankMap[selectedOrder.status]

  return (
    <div className="p-4 space-y-4">
      {/* Selector de Orden a Rastrear */}
      <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-pizza">
            [PB-04 · PB-06] Seguimiento en Tiempo Real
          </span>
          <h2 className="font-heading font-black text-carbon text-xl">Rastreo de Pedido y ETA</h2>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-ceniza">Folio:</label>
          <select
            value={selectedOrder.id}
            onChange={e => setTrackedOrderId(e.target.value)}
            className="bg-masa border border-corteza rounded-xl px-3 py-2 text-xs font-black text-carbon focus:outline-none"
          >
            {orders.map(o => (
              <option key={o.id} value={o.id}>
                #{o.id} · {o.address.fullName} ({o.status.toUpperCase()})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* [PB-06] Temporizador ETA con Cuenta Regresiva MM:SS y Simulador de Capacidad */}
      <div className="bg-carbon text-white rounded-3xl p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="bg-ember text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
              [PB-06] Algoritmo ETA Dinámico
            </span>
            <h3 className="font-heading font-black text-2xl sm:text-3xl mt-2">
              {selectedOrder.status === 'delivered'
                ? '¡Pedido Entregado!'
                : selectedOrder.status === 'cancelled'
                  ? 'Orden Cancelada'
                  : 'Tiempo Estimado de Llegada'}
            </h3>
            <p className="text-white/75 text-xs mt-1 font-semibold">{etaData.breakdownText}</p>
          </div>

          {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
            <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-3 text-center flex-shrink-0">
              <p className="text-[10px] uppercase tracking-widest text-white/70 font-bold">Cuenta Regresiva</p>
              <p className="font-heading font-black text-4xl sm:text-5xl text-ember tracking-tight">
                {formatMmSs(etaData.remainingSeconds)}
              </p>
              <p className="text-[11px] text-white/70 font-semibold">min : seg</p>
            </div>
          )}
        </div>

        {/* Simulador interactivo de repartidores disponibles para probar recálculo PB-06 en vivo */}
        <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-white/80 font-semibold">
            ⚙️ <strong>Recálculo en vivo [PB-06]:</strong> Ajustar repartidores activos en turno:
          </span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map(num => (
              <button
                key={num}
                onClick={() => setAvailableDrivers(num)}
                className={`w-7 h-7 rounded-lg font-black text-xs transition-all ${
                  availableDrivers === num ? 'bg-ember text-white' : 'bg-white/10 text-white/70'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* [PB-05] Banner de Alerta Push / SMS cuando está En camino */}
      {selectedOrder.status === 'on_way' && (
        <div className="bg-green-50 border-2 border-green-500/40 rounded-2xl p-4 flex items-start gap-3">
          <span className="text-2xl">📲</span>
          <div className="flex-1">
            <p className="text-xs font-black uppercase text-green-800">
              [PB-05] Alerta Push / SMS Enviada al +52 {selectedOrder.address.phone}
            </p>
            <p className="font-bold text-carbon text-sm mt-0.5">
              ¡Tu pedido #{selectedOrder.id} ya va en camino!
            </p>
            <p className="text-xs text-ceniza font-semibold mt-0.5">
              Repartidor: <strong>{selectedOrder.assignedDriverName}</strong> · Destino: {selectedOrder.address.street}{' '}
              {selectedOrder.address.number}, {selectedOrder.address.neighborhood}.
            </p>
          </div>
        </div>
      )}

      {/* [PB-04] Línea de Tiempo de Estatus */}
      <div className="bg-white rounded-2xl border border-corteza p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-carbon text-lg">Progreso del Pedido #{selectedOrder.id}</h3>
          <span className="text-xs font-black text-pizza">
            Vendedor: {selectedOrder.seller.id} ({selectedOrder.seller.name})
          </span>
        </div>

        {selectedOrder.status === 'cancelled' ? (
          <div className="bg-pizza/10 border border-pizza/30 rounded-2xl p-4 text-pizza">
            <p className="font-black text-base">❌ Orden Cancelada / Pedido Fantasma</p>
            <p className="text-xs font-semibold mt-1">{selectedOrder.cancellationNotes}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {STEPS.map((st, idx) => {
              const stepNum = idx + 1
              const done = currentRank > stepNum || selectedOrder.status === 'delivered'
              const active = currentRank === stepNum && selectedOrder.status !== 'delivered'

              return (
                <div
                  key={st.key}
                  className={`p-3.5 rounded-2xl border-2 transition-all ${
                    active
                      ? 'border-pizza bg-pizza/5 shadow-sm'
                      : done
                        ? 'border-green-500/40 bg-green-50/50'
                        : 'border-corteza bg-masa/50 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-2xl">{st.icon}</span>
                    {done && (
                      <span className="text-[10px] font-black bg-green-600 text-white px-2 py-0.5 rounded-full">
                        Completado
                      </span>
                    )}
                    {active && (
                      <span className="text-[10px] font-black bg-pizza text-white px-2 py-0.5 rounded-full animate-pulse">
                        Estado Actual
                      </span>
                    )}
                  </div>
                  <p className="font-black text-carbon text-sm">{st.title}</p>
                  <p className="text-ceniza text-xs font-semibold mt-1 leading-relaxed">{st.desc}</p>
                </div>
              )
            })}
          </div>
        )}

        {/* Detalle de Domicilio y Referencias [PB-11] */}
        <div className="mt-4 pt-4 border-t border-corteza grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-masa p-3 rounded-xl border border-corteza">
            <p className="font-black text-carbon uppercase text-[11px]">📍 Domicilio y Referencias [PB-11]</p>
            <p className="font-bold text-carbon mt-1">
              {selectedOrder.address.fullName} · Tel: {selectedOrder.address.phone}
            </p>
            <p className="text-ceniza font-semibold">
              {selectedOrder.address.street} #{selectedOrder.address.number}, {selectedOrder.address.neighborhood}
            </p>
            <p className="text-carbon font-semibold mt-1 bg-white p-2 rounded-lg border border-corteza">
              🏠 <strong>Ref:</strong> {selectedOrder.address.visualReferences}
            </p>
          </div>

          <div className="bg-masa p-3 rounded-xl border border-corteza flex flex-col justify-between">
            <div>
              <p className="font-black text-carbon uppercase text-[11px]">🍕 Detalle de Comanda</p>
              {selectedOrder.items.map((it, i) => (
                <p key={i} className="font-semibold text-carbon mt-1">
                  {it.qty}× {it.name} ({it.sizeLabel} · {it.crustLabel})
                </p>
              ))}
              <p className="font-black text-pizza text-sm mt-1">
                Total: ${selectedOrder.total.toFixed(2)} MXN (Anticipo 50%: ${selectedOrder.depositRequired.toFixed(2)})
              </p>
            </div>

            {/* [PB-07] Botón directo a Mesa de Ayuda por demoras */}
            <button
              onClick={onOpenSupport}
              className="mt-3 w-full bg-carbon text-white py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-2 active:scale-95"
            >
              🎧 ¿Demora o duda con tu pedido? Abrir Mesa de Ayuda [PB-07]
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// [PB-07] MÓDULO DE MESA DE AYUDA Y SOPORTE POR DEMORAS
// ─────────────────────────────────────────────────────────────
function CustomerSupportView({
  orders,
  tickets,
  defaultOrderId,
  onCreateTicket,
}: {
  orders: Order[]
  tickets: SupportTicket[]
  defaultOrderId: string
  onCreateTicket: (
    orderId: string,
    category: SupportTicket['category'],
    subject: string,
    description: string
  ) => SupportTicket
}) {
  const [selectedOrderId, setSelectedOrderId] = useState(defaultOrderId || (orders[0]?.id ?? 'PZ-102'))
  const [category, setCategory] = useState<SupportTicket['category']>('demora')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [lastCreated, setLastCreated] = useState<SupportTicket | null>(null)

  const canSend = subject.trim().length >= 5 && description.trim().length >= 10

  function handleSubmit() {
    if (!canSend) return
    const created = onCreateTicket(selectedOrderId, category, subject.trim(), description.trim())
    setLastCreated(created)
    setSubject('')
    setDescription('')
  }

  return (
    <div className="p-4 space-y-5">
      <div className="bg-white rounded-2xl border border-corteza p-5 shadow-sm">
        <span className="text-[10px] font-black uppercase tracking-wider bg-pizza/10 text-pizza px-2.5 py-1 rounded-full">
          [PB-07] Mesa de Ayuda y Atención Rápida
        </span>
        <h2 className="font-heading font-black text-carbon text-2xl mt-2">
          Soporte por Demoras e Incidencias
        </h2>
        <p className="text-ceniza text-xs font-semibold mt-1">
          Al reportar una demora o duda, el sistema genera un folio único de queja y lo asigna automáticamente a un agente en turno.
        </p>

        {lastCreated && (
          <div className="mt-4 bg-green-50 border-2 border-green-500/40 rounded-2xl p-4">
            <p className="text-xs font-black text-green-800 uppercase">
              ✅ Folio de Queja Generado Automáticamente
            </p>
            <p className="font-heading font-black text-carbon text-lg mt-0.5">
              Ticket #{lastCreated.id} · Orden #{lastCreated.orderId}
            </p>
            <p className="text-xs text-carbon font-bold mt-1">
              👩‍💼 Agente asignado: <span className="text-pizza">{lastCreated.assignedAgent}</span>
            </p>
          </div>
        )}

        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-carbon mb-1">Orden relacionada</label>
              <select
                value={selectedOrderId}
                onChange={e => setSelectedOrderId(e.target.value)}
                className="w-full bg-masa border border-corteza rounded-xl px-3.5 py-2.5 text-xs font-bold text-carbon"
              >
                {orders.map(o => (
                  <option key={o.id} value={o.id}>
                    #{o.id} · {o.address.fullName} ({o.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-carbon mb-1">Motivo del reporte</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as SupportTicket['category'])}
                className="w-full bg-masa border border-corteza rounded-xl px-3.5 py-2.5 text-xs font-bold text-carbon"
              >
                <option value="demora">⏱️ Demora en tiempo de entrega (ETA)</option>
                <option value="pedido_incompleto">🍕 Duda sobre ingredientes / tamaño</option>
                <option value="cambio_domicilio">📍 Aclaración de referencias de domicilio</option>
                <option value="otro">💬 Otro comentario</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-carbon mb-1">
              Asunto breve (mín. 5 caracteres) *
            </label>
            <input
              type="text"
              placeholder="Ej. Mi temporizador ETA marca menos de 5 min y aún no llega"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full bg-masa border border-corteza rounded-xl px-3.5 py-2.5 text-sm font-bold text-carbon focus:outline-none focus:border-pizza"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-carbon mb-1">
              Descripción detallada de la duda o demora (mín. 10 caracteres) *
            </label>
            <textarea
              rows={3}
              placeholder="Describe tu solicitud para que el agente de atención rápida valide con cocina o con tu repartidor..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-masa border border-corteza rounded-xl px-3.5 py-2 text-sm font-semibold text-carbon focus:outline-none focus:border-pizza"
            />
          </div>

          <button
            type="button"
            disabled={!canSend}
            onClick={handleSubmit}
            className={`w-full py-3.5 rounded-xl font-black text-sm transition-all ${
              canSend
                ? 'bg-pizza text-white active:scale-95 cursor-pointer'
                : 'bg-corteza text-ceniza cursor-not-allowed'
            }`}
          >
            Generar Folio de Soporte y Asignar Agente [PB-07]
          </button>
        </div>
      </div>

      {/* Historial de Tickets del Cliente */}
      <div className="space-y-3">
        <h3 className="font-heading font-bold text-carbon text-lg">Historial de Tickets en Mesa de Ayuda</h3>
        {tickets.map(t => (
          <div key={t.id} className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-heading font-black text-carbon text-base">#{t.id}</span>
                <span className="text-xs font-black bg-masa px-2.5 py-0.5 rounded-full border border-corteza text-carbon">
                  Orden #{t.orderId}
                </span>
              </div>
              <span
                className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                  t.status === 'resolved'
                    ? 'bg-green-100 text-green-700'
                    : t.status === 'in_progress'
                      ? 'bg-ember/15 text-ember'
                      : 'bg-pizza/15 text-pizza'
                }`}
              >
                {t.status === 'resolved' ? 'Resuelto' : t.status === 'in_progress' ? 'En atención' : 'Abierto'}
              </span>
            </div>
            <p className="font-bold text-carbon text-sm mt-2">{t.subject}</p>
            <p className="text-ceniza text-xs font-semibold mt-1">{t.description}</p>
            <div className="mt-2.5 pt-2.5 border-t border-corteza flex flex-wrap items-center justify-between text-xs text-ceniza font-bold">
              <span>👩‍💼 Asignado a: {t.assignedAgent}</span>
              <span>{minsAgo(t.createdAt)}</span>
            </div>
            {t.adminResponse && (
              <div className="mt-2.5 bg-masa p-3 rounded-xl border border-corteza text-xs">
                <p className="font-black text-pizza">Respuesta de Mesa de Ayuda:</p>
                <p className="text-carbon font-semibold mt-0.5">{t.adminResponse}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// [PB-09] VISTA DE VENDEDOR AUTENTICADO (POS CAPTURA)
// ─────────────────────────────────────────────────────────────
function SellerPOSView({
  pizzas,
  orders,
  activeSeller,
  setActiveSeller,
  onSelectPizza,
}: {
  pizzas: Pizza[]
  orders: Order[]
  activeSeller: SellerProfile
  setActiveSeller: (s: SellerProfile) => void
  onSelectPizza: (p: Pizza) => void
}) {
  const sellerOrders = orders.filter(o => o.seller.id === activeSeller.id)
  const sellerTotal = sellerOrders
    .filter(o => o.status !== 'cancelled')
    .reduce((acc, o) => acc + o.total, 0)

  return (
    <div className="p-4 space-y-5">
      {/* Selector de Vendedor Autenticado [PB-09] */}
      <div className="bg-carbon text-white rounded-3xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider bg-ember text-white px-2.5 py-1 rounded-full">
              [PB-09] Control de Vendedor Responsable
            </span>
            <h2 className="font-heading font-black text-2xl mt-2">
              Terminal de Captura · {activeSeller.id} ({activeSeller.name})
            </h2>
            <p className="text-white/70 text-xs font-semibold mt-0.5">
              Toda orden capturada desde aquí registra tu firma digital para Cocina y Corte de Caja.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SELLERS.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSeller(s)}
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all ${
                  activeSeller.id === s.id
                    ? 'bg-pizza text-white shadow-sm'
                    : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                {s.id} · {s.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/15">
          <div>
            <p className="text-white/60 text-xs font-bold">Órdenes con tu firma</p>
            <p className="font-heading font-black text-2xl text-ember">{sellerOrders.length}</p>
          </div>
          <div>
            <p className="text-white/60 text-xs font-bold">Ventas activas/concluidas</p>
            <p className="font-heading font-black text-2xl text-green-400">${sellerTotal.toFixed(2)}</p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-white/60 text-xs font-bold">Turno asignado</p>
            <p className="font-bold text-sm text-white mt-1">{activeSeller.shift}</p>
          </div>
        </div>
      </div>

      {/* Selección rápida para abrir formulario obligatorio PB-01 */}
      <div>
        <h3 className="font-heading font-bold text-carbon text-xl mb-3">
          Selecciona Pizza para Capturar Orden [PB-01 / PB-10 / PB-11]
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {pizzas.map(p => (
            <div
              key={p.id}
              onClick={() => onSelectPizza(p)}
              className="bg-white rounded-2xl border border-corteza overflow-hidden shadow-sm cursor-pointer active:scale-95 transition-transform flex flex-col justify-between"
            >
              <img src={p.photo} alt={p.name} className="w-full h-32 object-cover bg-masa-dk" />
              <div className="p-3.5">
                <p className="font-bold text-carbon text-base">{p.name}</p>
                <p className="text-pizza font-black text-sm mt-0.5">Base ${p.price} MXN</p>
                <button className="mt-2.5 w-full bg-pizza text-white py-2 rounded-xl font-black text-xs">
                  + Capturar con firma {activeSeller.id}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bitácora de órdenes registradas por este vendedor */}
      <div className="space-y-2.5">
        <h3 className="font-heading font-bold text-carbon text-lg">
          Pedidos Registrados por {activeSeller.id} · {activeSeller.name}
        </h3>
        {sellerOrders.map(o => (
          <div
            key={o.id}
            className="bg-white rounded-2xl border border-corteza p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-black text-carbon text-base">#{o.id}</span>
                <span className="text-xs font-black text-pizza bg-pizza/10 px-2 py-0.5 rounded-full">
                  Firma: {o.seller.id} ({o.seller.name})
                </span>
              </div>
              <p className="text-carbon font-bold text-xs mt-1">
                Cliente: {o.address.fullName} · Tel: {o.address.phone}
              </p>
              <p className="text-ceniza text-xs font-semibold">
                {o.address.street} {o.address.number}, {o.address.neighborhood}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-black text-carbon text-base">${o.total.toFixed(2)} MXN</p>
              <p className="text-xs font-bold text-ceniza">
                Anticipo 50%: ${o.depositRequired.toFixed(2)} ({o.validatedByCoordinator ? 'Validado ✅' : 'Pendiente ⏳'})
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// [PB-08 & PB-09] COCINA — BITÁCORA UNIFICADA CON BLOQUEO MANUAL
// ─────────────────────────────────────────────────────────────
function KitchenUnifiedBoard({
  orders,
  tab,
  setTab,
  onMarkReady,
}: {
  orders: Order[]
  tab: 'preparing' | 'ready'
  setTab: (t: 'preparing' | 'ready') => void
  onMarkReady: (orderId: string) => void
}) {
  const [manualAttemptAlert, setManualAttemptAlert] = useState(false)

  // [PB-08] EXCLUSIVAMENTE pedidos validados por el coordinador (validatedByCoordinator === true)
  const validatedKitchenOrders = orders.filter(
    o => o.validatedByCoordinator && (o.status === 'preparing' || o.status === 'ready')
  )
  const heldUnvalidatedCount = orders.filter(
    o => !o.validatedByCoordinator && o.status === 'received'
  ).length

  const preparingOrders = validatedKitchenOrders.filter(o => o.status === 'preparing')
  const readyOrders = validatedKitchenOrders.filter(o => o.status === 'ready')
  const shown = tab === 'preparing' ? preparingOrders : readyOrders

  return (
    <div>
      <div className="bg-carbon px-4 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-ember text-xs font-black uppercase tracking-widest">
              [PB-08] Bitácora Digital Centralizada — Producción Cocina
            </p>
            <h2 className="font-heading font-black text-white text-2xl">
              Solo Órdenes Validadas con Anticipo 50%
            </h2>
          </div>

          {/* [PB-08] Control explícito de bloqueo de ingreso manual en Cocina */}
          <button
            onClick={() => setManualAttemptAlert(true)}
            className="bg-white/10 hover:bg-white/15 border border-white/20 text-white px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-2 self-start sm:self-center"
          >
            <Ic n="lock" /> + Ingreso Manual (Bloqueado PB-08)
          </button>
        </div>

        {manualAttemptAlert && (
          <div className="bg-pizza text-white rounded-2xl p-4 mb-4 flex items-start justify-between gap-3">
            <div className="text-xs">
              <p className="font-black text-sm">
                🚫 [PB-08] Restricción Activa: Prohibido el ingreso manual de comandas en Cocina
              </p>
              <p className="text-white/90 font-semibold mt-1">
                Para evitar pedidos sin cobro o pérdidas de materia prima, ninguna pizza puede ingresarse manualmente en producción. Todo pedido debe capturarse con formulario obligatorio [PB-01] y tener el anticipo del 50% confirmado por el Coordinador [PB-02].
              </p>
            </div>
            <button onClick={() => setManualAttemptAlert(false)} className="text-white/80 p-1">
              <Ic n="close" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <p className="text-blue-400 font-heading font-black text-3xl leading-none">
              {preparingOrders.length}
            </p>
            <p className="text-white/70 text-xs mt-1 font-bold">En horno (Validados)</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
            <p className="text-green-400 font-heading font-black text-3xl leading-none">
              {readyOrders.length}
            </p>
            <p className="text-white/70 text-xs mt-1 font-bold">Listos para Reparto</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-3 border border-ember/40">
            <p className="text-ember font-heading font-black text-3xl leading-none">
              {heldUnvalidatedCount}
            </p>
            <p className="text-white/70 text-xs mt-1 font-bold">Retenidos sin anticipo (Ocultos)</p>
          </div>
        </div>
      </div>

      {/* Tabs de Cocina */}
      <div className="flex gap-2 px-4 mt-4">
        <button
          onClick={() => setTab('preparing')}
          className={`flex-1 py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all ${
            tab === 'preparing'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-blue-50 text-blue-600 border border-blue-200'
          }`}
        >
          <span>👨‍🍳 En Preparación</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-black/20">{preparingOrders.length}</span>
        </button>
        <button
          onClick={() => setTab('ready')}
          className={`flex-1 py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all ${
            tab === 'ready'
              ? 'bg-green-600 text-white shadow-sm'
              : 'bg-green-50 text-green-600 border border-green-200'
          }`}
        >
          <span>✅ Listos para Repartidor</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-black/20">{readyOrders.length}</span>
        </button>
      </div>

      {/* Lista de Comandas Validadas */}
      <div className="px-4 mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 pb-6">
        {shown.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-corteza">
            <p className="text-4xl mb-2">👨‍🍳</p>
            <p className="font-bold text-carbon text-base">Sin comandas en esta bandeja</p>
            <p className="text-ceniza text-xs font-semibold mt-1">
              Los pedidos retenidos sin anticipo del 50% ({heldUnvalidatedCount}) no ingresan a cocina hasta que el Coordinador los valide.
            </p>
          </div>
        )}

        {shown.map(o => (
          <div key={o.id} className="bg-white rounded-2xl border border-corteza overflow-hidden shadow-sm flex flex-col justify-between">
            <div>
              <div
                className={`px-4 py-3 flex items-center justify-between ${
                  o.status === 'preparing' ? 'bg-blue-50' : 'bg-green-50'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-heading font-black text-carbon text-lg">#{o.id}</p>
                    <span className="text-[10px] font-black bg-green-600 text-white px-2 py-0.5 rounded-full">
                      ✓ Anticipo 50% Validado
                    </span>
                  </div>
                  <p className="text-ceniza text-xs font-bold mt-0.5">
                    Cliente: {o.address.fullName} · Folio Pago: {o.deposit.folio}
                  </p>
                </div>
                <div className="text-right">
                  {/* [PB-09] ID y nombre del vendedor en la comanda interna de cocina */}
                  <span className="inline-block bg-carbon text-white text-[11px] font-black px-2.5 py-1 rounded-full">
                    [PB-09] {o.seller.id} · {o.seller.name}
                  </span>
                  <p className="text-ceniza text-xs mt-1 flex items-center gap-1 justify-end font-bold">
                    <Ic n="clock" /> {minsAgo(o.createdAt)}
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-2.5">
                {o.items.map((it, idx) => (
                  <div key={idx} className="bg-masa p-3 rounded-xl border border-corteza">
                    <p className="text-carbon text-sm font-black">
                      <span className="text-pizza text-base">×{it.qty}</span> {it.name}
                    </p>
                    <p className="text-xs font-bold text-ceniza mt-0.5">
                      Tamaño: <span className="text-carbon">{it.sizeLabel}</span> · Masa:{' '}
                      <span className="text-carbon">{it.crustLabel}</span>
                    </p>
                    {it.extraIngredients.length > 0 && (
                      <p className="text-xs font-bold text-green-700 mt-1">
                        + Agregar: {it.extraIngredients.map(e => e.name).join(', ')}
                      </p>
                    )}
                    {it.removedIngredients.length > 0 && (
                      <p className="text-xs font-bold text-pizza mt-0.5">
                        − Quitar: Sin {it.removedIngredients.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="px-4 pb-4">
              {o.status === 'preparing' ? (
                <button
                  onClick={() => onMarkReady(o.id)}
                  className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-black text-sm active:scale-95 transition-transform"
                >
                  ✅ Terminar Horno y Pasar a Repartidor
                </button>
              ) : (
                <div className="py-2.5 text-center bg-green-50 rounded-xl text-green-700 font-black text-sm border border-green-200">
                  ✅ Empacado · Esperando Repartidor
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// [PB-05 & PB-11] VISTA DE REPARTIDOR (REFERENCIAS + GOOGLE MAPS)
// ─────────────────────────────────────────────────────────────
function DriverDeliveryView({
  orders,
  tab,
  setTab,
  availableDrivers,
  onStartRoute,
  onCompleteDelivery,
  onReportIncident,
}: {
  orders: Order[]
  tab: 'ready' | 'on_way' | 'history'
  setTab: (t: 'ready' | 'on_way' | 'history') => void
  availableDrivers: number
  onStartRoute: (orderId: string) => void
  onCompleteDelivery: (orderId: string) => void
  onReportIncident: (orderId: string, notes: string) => void
}) {
  const [incidentOrderId, setIncidentOrderId] = useState<string | null>(null)
  const [incidentNotes, setIncidentNotes] = useState(
    'Cliente no atendió el timbre ni llamadas tras 15 minutos en el domicilio indicado.'
  )

  const readyList = orders.filter(o => o.status === 'ready')
  const onWayList = orders.filter(o => o.status === 'on_way')
  const historyList = orders.filter(o => o.status === 'delivered' || o.status === 'cancelled')

  const shown = tab === 'ready' ? readyList : tab === 'on_way' ? onWayList : historyList

  return (
    <div className="p-4 space-y-4">
      <div className="bg-carbon text-white rounded-3xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider bg-ember text-white px-2.5 py-1 rounded-full">
              [PB-05 · PB-11] Módulo de Reparto y Geolocalización
            </span>
            <h2 className="font-heading font-black text-2xl mt-2">
              Bitácora de Entregas a Domicilio
            </h2>
            <p className="text-white/75 text-xs font-semibold">
              Repartidores activos en turno: <strong>{availableDrivers}</strong> · Incluye referencias visuales de fachada y apertura en Google Maps.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <button
            onClick={() => setTab('ready')}
            className={`py-2.5 px-3 rounded-xl text-xs font-black ${
              tab === 'ready' ? 'bg-ember text-white' : 'bg-white/10 text-white/70'
            }`}
          >
            📦 Por Salir ({readyList.length})
          </button>
          <button
            onClick={() => setTab('on_way')}
            className={`py-2.5 px-3 rounded-xl text-xs font-black ${
              tab === 'on_way' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white/70'
            }`}
          >
            🛵 En Camino ({onWayList.length})
          </button>
          <button
            onClick={() => setTab('history')}
            className={`py-2.5 px-3 rounded-xl text-xs font-black ${
              tab === 'history' ? 'bg-green-600 text-white' : 'bg-white/10 text-white/70'
            }`}
          >
            📋 Historial ({historyList.length})
          </button>
        </div>
      </div>

      {/* Modal inline para reportar entrega no concretada [PB-12] */}
      {incidentOrderId && (
        <div className="bg-pizza/10 border-2 border-pizza rounded-2xl p-4 space-y-3">
          <p className="font-black text-pizza text-sm">
            ⚠️ Reportar Incidencia / Entrega No Concretada · Orden #{incidentOrderId} [PB-12]
          </p>
          <textarea
            rows={2}
            value={incidentNotes}
            onChange={e => setIncidentNotes(e.target.value)}
            className="w-full bg-white border border-corteza rounded-xl p-2.5 text-xs font-semibold text-carbon"
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                onReportIncident(incidentOrderId, incidentNotes)
                setIncidentOrderId(null)
              }}
              className="bg-pizza text-white px-4 py-2 rounded-xl font-black text-xs"
            >
              Confirmar No Entregado (Registrar Pérdida)
            </button>
            <button
              onClick={() => setIncidentOrderId(null)}
              className="bg-white border border-corteza text-carbon px-4 py-2 rounded-xl font-bold text-xs"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {shown.length === 0 && (
          <div className="col-span-full bg-white rounded-2xl border border-corteza p-10 text-center">
            <p className="text-3xl mb-2">🛵</p>
            <p className="font-bold text-carbon">No hay pedidos en esta sección</p>
          </div>
        )}

        {shown.map(o => {
          const mapsUrl = buildGoogleMapsUrl(o)
          const remainingBalance = Math.max(0, o.total - o.deposit.amountPaid)

          return (
            <div
              key={o.id}
              className="bg-white rounded-2xl border border-corteza p-4 shadow-sm flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between border-b border-corteza pb-2.5">
                  <div>
                    <span className="font-heading font-black text-carbon text-xl">#{o.id}</span>
                    <span className="ml-2 text-xs font-bold text-ceniza">
                      Vendedor: {o.seller.id}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-black px-2.5 py-1 rounded-full ${
                      o.status === 'ready'
                        ? 'bg-ember/15 text-ember'
                        : o.status === 'on_way'
                          ? 'bg-blue-100 text-blue-700'
                          : o.status === 'delivered'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-pizza/15 text-pizza'
                    }`}
                  >
                    {o.status === 'ready'
                      ? 'Listo para Salir'
                      : o.status === 'on_way'
                        ? 'En Camino'
                        : o.status === 'delivered'
                          ? 'Entregado'
                          : 'No Entregado / Cancelado'}
                  </span>
                </div>

                {/* Dirección y Teléfono */}
                <div className="mt-3 space-y-1 text-xs">
                  <p className="font-black text-carbon text-sm">
                    👤 {o.address.fullName} · 📱 +52 {o.address.phone}
                  </p>
                  <p className="font-bold text-carbon">
                    📍 {o.address.street} #{o.address.number}, {o.address.neighborhood}
                  </p>
                </div>

                {/* [PB-11] Referencias visuales destacadas */}
                <div className="mt-3 bg-ember/10 border border-ember/30 rounded-xl p-3">
                  <p className="text-[10px] font-black uppercase text-ember tracking-wider">
                    🏠 [PB-11] Referencias Visuales de la Casa / Fachada
                  </p>
                  <p className="text-carbon font-bold text-xs mt-1 leading-relaxed">
                    "{o.address.visualReferences}"
                  </p>
                </div>

                {/* Resumen de cobro pendiente */}
                <div className="mt-3 bg-masa p-2.5 rounded-xl border border-corteza flex items-center justify-between text-xs">
                  <span className="font-semibold text-ceniza">
                    Total: ${o.total.toFixed(2)} (Anticipo: ${o.deposit.amountPaid.toFixed(2)})
                  </span>
                  <span className="font-black text-pizza">
                    Saldo al entregar: ${remainingBalance.toFixed(2)} MXN
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                {/* [PB-11] Botón directo a Google Maps */}
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-masa-dk hover:bg-corteza text-carbon py-2.5 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Ic n="map" /> Abrir Ubicación en Google Maps [PB-11] ↗
                </a>

                {o.status === 'ready' && (
                  <button
                    onClick={() => onStartRoute(o.id)}
                    className="w-full bg-ember text-white py-3 rounded-xl font-black text-sm active:scale-95 transition-transform"
                  >
                    🛵 Iniciar Ruta → Pasar a "En camino" [Dispara Push/SMS PB-05]
                  </button>
                )}

                {o.status === 'on_way' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onCompleteDelivery(o.id)}
                      className="bg-green-600 text-white py-3 rounded-xl font-black text-xs active:scale-95"
                    >
                      ✅ Confirmar Entregado
                    </button>
                    <button
                      onClick={() => setIncidentOrderId(o.id)}
                      className="bg-pizza/15 text-pizza border border-pizza/30 py-3 rounded-xl font-black text-xs active:scale-95"
                    >
                      ⚠️ No Entregado [PB-12]
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// [PB-02, PB-07, PB-08, PB-09, PB-12]
// PANEL DE ADMINISTRADOR / COORDINADOR
// ─────────────────────────────────────────────────────────────
function AdminCoordinatorPanel({
  tab,
  setTab,
  pizzas,
  orders,
  tickets,
  availableDrivers,
  setAvailableDrivers,
  onConfirmDeposit,
  onCancelOrder,
  onRespondTicket,
}: {
  tab: AdminTab
  setTab: (t: AdminTab) => void
  pizzas: Pizza[]
  orders: Order[]
  tickets: SupportTicket[]
  availableDrivers: number
  setAvailableDrivers: (n: number) => void
  onConfirmDeposit: (orderId: string, amountPaid: number, folio: string, receiptFileName?: string) => void
  onCancelOrder: (orderId: string, reason: CancellationReason, notes: string, customLoss?: number) => void
  onRespondTicket: (ticketId: string, responseText: string, resolve: boolean) => void
}) {
  // States for Deposit Validation [PB-02]
  const [folioInputs, setFolioInputs] = useState<Record<string, string>>({})
  const [amountInputs, setAmountInputs] = useState<Record<string, string>>({})
  const [fileNames, setFileNames] = useState<Record<string, string>>({})
  const [validationError, setValidationError] = useState<Record<string, string>>({})

  // States for Support Response [PB-07]
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({})

  const pendingOrders = orders.filter(o => o.status === 'received' && !o.validatedByCoordinator)
  const completedOrders = orders.filter(o => o.status === 'delivered')
  const activeOrders = orders.filter(
    o => o.status === 'preparing' || o.status === 'ready' || o.status === 'on_way'
  )
  const cancelledOrders = orders.filter(o => o.status === 'cancelled')

  const totalCompletedRevenue = completedOrders.reduce((s, o) => s + o.total, 0)
  const totalActiveRevenue = activeOrders.reduce((s, o) => s + o.total, 0)
  const totalFinancialLoss = cancelledOrders.reduce((s, o) => s + o.financialLoss, 0)

  function handleFileChange(orderId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setFileNames(prev => ({ ...prev, [orderId]: file.name }))
      if (!folioInputs[orderId]) {
        setFolioInputs(prev => ({ ...prev, [orderId]: `COMP-${Math.floor(10000 + Math.random() * 90000)}` }))
      }
    }
  }

  function submitDepositValidation(order: Order) {
    const rawAmount = amountInputs[order.id] ?? String(order.depositRequired)
    const parsedAmount = Number(rawAmount)
    const folio = (folioInputs[order.id] ?? '').trim()
    const fileName = fileNames[order.id]

    if (Number.isNaN(parsedAmount) || parsedAmount < order.depositRequired) {
      setValidationError(prev => ({
        ...prev,
        [order.id]: `El anticipo debe cubrir al menos el 50% ($${order.depositRequired.toFixed(2)} MXN).`,
      }))
      return
    }

    if (!folio && !fileName) {
      setValidationError(prev => ({
        ...prev,
        [order.id]: 'Ingresa el folio de transferencia o adjunta el comprobante de pago.',
      }))
      return
    }

    setValidationError(prev => ({ ...prev, [order.id]: '' }))
    onConfirmDeposit(order.id, parsedAmount, folio || 'COMPROBANTE-ADJUNTO', fileName)
  }

  // Group sales by seller [PB-09]
  const salesBySeller = orders.reduce<
    Record<string, { sellerId: string; sellerName: string; count: number; total: number; lost: number }>
  >((acc, o) => {
    const key = o.seller.id
    if (!acc[key]) {
      acc[key] = {
        sellerId: o.seller.id,
        sellerName: o.seller.name,
        count: 0,
        total: 0,
        lost: 0,
      }
    }
    acc[key].count += 1
    if (o.status === 'cancelled') {
      acc[key].lost += o.financialLoss
    } else {
      acc[key].total += o.total
    }
    return acc
  }, {})

  return (
    <div>
      {/* Header Admin */}
      <div className="no-print bg-pizza px-4 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-white/70 text-xs font-bold uppercase tracking-widest">
              Panel de Coordinación y Administración
            </p>
            <h2 className="font-heading font-black text-white text-2xl mt-0.5">
              Lucía Flores · Control Operativo
            </h2>
          </div>

          {/* Desktop Tab Switcher */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['validation', `Anticipos 50% (${pendingOrders.length})`],
                ['cashbox', 'Caja y Vendedores [PB-09]'],
                ['support', `Soporte (${tickets.length})`],
                ['reports', 'Reportes PDF/Excel [PB-12]'],
                ['menu', 'Catálogo'],
              ] as [AdminTab, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                  tab === t ? 'bg-white text-pizza shadow-sm' : 'bg-pizza-dark text-white/80'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-5 pb-28 space-y-5">
        {/* ── TAB 1: VALIDACIÓN DE ANTICIPOS 50% [PB-02 & PB-08] ── */}
        {tab === 'validation' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider bg-ember/15 text-ember px-2.5 py-1 rounded-full">
                  [PB-02 · PB-08] Filtro Coordinador antes de Cocina
                </span>
                <h3 className="font-heading font-bold text-carbon text-xl mt-1">
                  Validación de Anticipos del 50%
                </h3>
                <p className="text-ceniza text-xs font-semibold">
                  Confirma el comprobante o folio de pago para liberar el pedido a la Bitácora de Cocina (En preparación), o descártalo como Pedido Fantasma.
                </p>
              </div>
              <div className="bg-masa px-4 py-2.5 rounded-xl border border-corteza text-right flex-shrink-0">
                <p className="text-[11px] font-bold text-ceniza">Pendientes de validar</p>
                <p className="font-heading font-black text-2xl text-pizza">{pendingOrders.length}</p>
              </div>
            </div>

            {pendingOrders.length === 0 && (
              <div className="bg-white rounded-2xl border border-corteza p-10 text-center">
                <p className="text-3xl mb-2">✅</p>
                <p className="font-bold text-carbon">Todos los pedidos tienen anticipo verificado</p>
                <p className="text-ceniza text-xs font-semibold mt-1">
                  Puedes capturar un nuevo pedido desde el rol Cliente o Vendedor para probar la validación del 50%.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingOrders.map(o => {
                const currentAmount = amountInputs[o.id] ?? String(o.depositRequired)
                const currentFolio = folioInputs[o.id] ?? ''
                const attachedName = fileNames[o.id]
                const err = validationError[o.id]

                return (
                  <div
                    key={o.id}
                    className="bg-white rounded-2xl border-2 border-ember/40 p-4 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-corteza pb-2.5">
                        <div>
                          <span className="font-heading font-black text-carbon text-xl">#{o.id}</span>
                          <span className="ml-2 text-xs font-black bg-carbon text-white px-2.5 py-0.5 rounded-full">
                            [PB-09] {o.seller.id} · {o.seller.name}
                          </span>
                        </div>
                        <span className="text-xs font-black text-ember bg-ember/10 px-2.5 py-1 rounded-full">
                          Retenido (Sin Anticipo)
                        </span>
                      </div>

                      <div className="mt-3 text-xs space-y-1">
                        <p className="font-bold text-carbon">
                          Cliente: {o.address.fullName} · Tel: {o.address.phone}
                        </p>
                        <p className="text-ceniza font-semibold">
                          Dirección: {o.address.street} #{o.address.number}, {o.address.neighborhood}
                        </p>
                        <p className="text-ceniza font-semibold">
                          Ref. Visual: "{o.address.visualReferences}"
                        </p>
                      </div>

                      <div className="mt-3 bg-masa p-3 rounded-xl border border-corteza text-xs space-y-1">
                        {o.items.map((it, idx) => (
                          <p key={idx} className="font-bold text-carbon">
                            {it.qty}× {it.name} ({it.sizeLabel} · {it.crustLabel})
                          </p>
                        ))}
                        <div className="pt-2 border-t border-corteza flex justify-between items-center">
                          <span className="font-bold text-ceniza">Total Orden: ${o.total.toFixed(2)} MXN</span>
                          <span className="font-black text-pizza text-sm">
                            50% Requerido: ${o.depositRequired.toFixed(2)} MXN
                          </span>
                        </div>
                      </div>

                      {/* Inputs de Comprobante y Folio [PB-02] */}
                      <div className="mt-3 space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-bold text-carbon mb-1">
                              Monto Depositado ($ MXN) *
                            </label>
                            <input
                              type="number"
                              min={o.depositRequired}
                              step="0.5"
                              value={currentAmount}
                              onChange={e =>
                                setAmountInputs(prev => ({ ...prev, [o.id]: e.target.value }))
                              }
                              className="w-full bg-masa border border-corteza rounded-xl px-3 py-2 text-xs font-black text-carbon"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-carbon mb-1">
                              Folio SPEI / Autorización *
                            </label>
                            <input
                              type="text"
                              placeholder="Ej. SPEI-994120"
                              value={currentFolio}
                              onChange={e =>
                                setFolioInputs(prev => ({ ...prev, [o.id]: e.target.value }))
                              }
                              className="w-full bg-masa border border-corteza rounded-xl px-3 py-2 text-xs font-bold text-carbon"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-carbon mb-1">
                            Adjuntar Comprobante de Pago (Imagen / PDF) [PB-02]
                          </label>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={e => handleFileChange(o.id, e)}
                            className="w-full text-xs text-ceniza file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-pizza/10 file:text-pizza cursor-pointer"
                          />
                          {attachedName && (
                            <p className="text-[11px] text-green-700 font-bold mt-1">
                              📎 Archivo adjunto: {attachedName}
                            </p>
                          )}
                        </div>

                        {err && (
                          <p className="text-xs font-bold text-pizza bg-pizza/10 p-2 rounded-xl">
                            {err}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={() => submitDepositValidation(o)}
                        className="flex-1 bg-green-600 text-white py-3 px-3 rounded-xl font-black text-xs active:scale-95"
                      >
                        ✅ Confirmar 50% y Enviar a Cocina
                      </button>
                      <button
                        onClick={() =>
                          onCancelOrder(
                            o.id,
                            'ghost_no_deposit',
                            'Pedido fantasma descartado por Coordinador: sin depósito del 50% confirmado.'
                          )
                        }
                        className="bg-pizza/15 text-pizza border border-pizza/30 py-3 px-3 rounded-xl font-black text-xs active:scale-95"
                      >
                        👻 Marcar Pedido Fantasma
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ── TAB 2: RESUMEN DE CAJA Y VENTAS POR VENDEDOR [PB-09] ── */}
        {tab === 'cashbox' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider bg-carbon text-white px-2.5 py-1 rounded-full">
                  [PB-09 · PB-06] Auditoría de Vendedores y Capacidad
                </span>
                <h3 className="font-heading font-bold text-carbon text-xl mt-1">
                  Resumen de Caja por Vendedor Responsable
                </h3>
              </div>
              <div className="flex items-center gap-2 bg-masa p-2.5 rounded-xl border border-corteza">
                <span className="text-xs font-bold text-carbon">Repartidores disp. [PB-06]:</span>
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    onClick={() => setAvailableDrivers(n)}
                    className={`w-7 h-7 rounded-lg text-xs font-black ${
                      availableDrivers === n ? 'bg-pizza text-white' : 'bg-white text-ceniza border border-corteza'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.values(salesBySeller).map(s => (
                <div key={s.sellerId} className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
                  <span className="text-[11px] font-black bg-pizza/10 text-pizza px-2.5 py-0.5 rounded-full">
                    ID: {s.sellerId}
                  </span>
                  <p className="font-heading font-black text-carbon text-lg mt-1">{s.sellerName}</p>
                  <p className="text-ceniza text-xs font-bold mt-1">
                    Órdenes registradas: <strong>{s.count}</strong>
                  </p>
                  <p className="text-green-700 font-black text-base mt-2">
                    Ventas Activas/Entregadas: ${s.total.toFixed(2)}
                  </p>
                  {s.lost > 0 && (
                    <p className="text-pizza font-bold text-xs mt-0.5">
                      Canceladas/Fantasma: -${s.lost.toFixed(2)} MXN
                    </p>
                  )}
                </div>
              ))}
            </div>

            <h4 className="font-heading font-bold text-carbon text-lg">Bitácora General de Órdenes</h4>
            <div className="space-y-2.5">
              {orders.map(o => (
                <div
                  key={o.id}
                  className="bg-white rounded-2xl border border-corteza p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm text-xs"
                >
                  <div>
                    <p className="font-black text-carbon text-sm">
                      #{o.id} · {o.address.fullName} ({o.address.phone})
                    </p>
                    <p className="text-ceniza font-semibold">
                      Vendedor responsable: <strong className="text-carbon">{o.seller.id} · {o.seller.name}</strong> ({o.seller.channel})
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-black text-pizza text-sm">${o.total.toFixed(2)} MXN</p>
                    <p className="text-ceniza font-bold">
                      Anticipo: ${o.deposit.amountPaid.toFixed(2)} / ${o.depositRequired.toFixed(2)} · Estatus:{' '}
                      <strong className="uppercase text-carbon">{o.status}</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 3: MESA DE AYUDA Y TICKETS DE SOPORTE [PB-07] ── */}
        {tab === 'support' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
              <span className="text-[10px] font-black uppercase tracking-wider bg-pizza/10 text-pizza px-2.5 py-1 rounded-full">
                [PB-07] Gestión de Tickets de Soporte por Demoras
              </span>
              <h3 className="font-heading font-bold text-carbon text-xl mt-1">
                Bandeja de Atención Rápida
              </h3>
            </div>

            {tickets.map(t => (
              <div key={t.id} className="bg-white rounded-2xl border border-corteza p-4 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-heading font-black text-carbon text-lg">#{t.id}</span>
                    <span className="ml-2 text-xs font-black bg-masa px-2.5 py-0.5 rounded-full border border-corteza">
                      Orden #{t.orderId} · {t.customerName} ({t.customerPhone})
                    </span>
                  </div>
                  <span className="text-xs font-black text-pizza">{t.assignedAgent}</span>
                </div>
                <p className="font-bold text-carbon text-sm">{t.subject}</p>
                <p className="text-ceniza text-xs font-semibold">{t.description}</p>

                {t.adminResponse && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-xs">
                    <p className="font-black text-green-800">Respuesta registrada:</p>
                    <p className="text-carbon font-semibold mt-0.5">{t.adminResponse}</p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Escribir respuesta oficial para el cliente..."
                    value={replyInputs[t.id] ?? ''}
                    onChange={e => setReplyInputs(prev => ({ ...prev, [t.id]: e.target.value }))}
                    className="flex-1 bg-masa border border-corteza rounded-xl px-3.5 py-2 text-xs font-bold text-carbon"
                  />
                  <button
                    onClick={() => {
                      const txt = (replyInputs[t.id] ?? '').trim()
                      if (!txt) return
                      onRespondTicket(t.id, txt, true)
                      setReplyInputs(prev => ({ ...prev, [t.id]: '' }))
                    }}
                    className="bg-green-600 text-white px-4 py-2 rounded-xl font-black text-xs"
                  >
                    Responder y Resolver
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TAB 4: REPORTE FINANCIERO DE INCIDENCIAS Y PEDIDOS FANTASMA [PB-12] ── */}
        {tab === 'reports' && (
          <div className="space-y-5">
            {/* Barra de Exportación PDF y Excel [PB-12] */}
            <div className="no-print bg-white rounded-2xl border border-corteza p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider bg-pizza/10 text-pizza px-2.5 py-1 rounded-full">
                  [PB-12] Reporte Ejecutivo de Incidencias y Pérdidas
                </span>
                <h3 className="font-heading font-bold text-carbon text-xl mt-1">
                  Balance de Ventas Concluidas vs. Cancelaciones / Pedidos Fantasma
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => exportOrdersToExcelCsv(orders)}
                  className="bg-green-700 text-white px-4 py-2.5 rounded-xl font-black text-xs active:scale-95 flex items-center gap-1.5 shadow-sm"
                >
                  📊 Exportar Excel (.CSV UTF-8)
                </button>
                <button
                  onClick={() => window.print()}
                  className="bg-carbon text-white px-4 py-2.5 rounded-xl font-black text-xs active:scale-95 flex items-center gap-1.5 shadow-sm"
                >
                  🖨️ Exportar PDF (Imprimir Reporte)
                </button>
              </div>
            </div>

            {/* Encabezado visible al imprimir en PDF */}
            <div className="bg-white rounded-3xl border border-corteza p-5 shadow-sm space-y-5">
              <div className="border-b border-corteza pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-heading font-black text-carbon text-2xl">
                    Pizzería Artesanal · Reporte Financiero y de Incidencias [PB-12]
                  </h2>
                  <p className="text-ceniza text-xs font-bold">
                    Fecha de corte: {new Date().toLocaleString('es-MX')} · Generado por: Lucía Flores (Coordinación)
                  </p>
                </div>
                <span className="text-xs font-black bg-pizza/10 text-pizza px-3 py-1 rounded-full self-start">
                  Auditoría Sprints 1, 2 y 3
                </span>
              </div>

              {/* KPIs Financieros con Pérdida Total Explícita */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 min-w-0">
                  <p className="text-green-800 text-xs font-black uppercase">Ventas Concluidas</p>
                  <p className="font-heading font-black text-green-700 text-2xl break-words mt-1">
                    ${totalCompletedRevenue.toFixed(2)}
                  </p>
                  <p className="text-green-700 text-xs font-bold mt-1">
                    {completedOrders.length} orden(es) entregada(s)
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 min-w-0">
                  <p className="text-blue-800 text-xs font-black uppercase">En Operación Activa</p>
                  <p className="font-heading font-black text-blue-700 text-2xl break-words mt-1">
                    ${totalActiveRevenue.toFixed(2)}
                  </p>
                  <p className="text-blue-700 text-xs font-bold mt-1">
                    {activeOrders.length} orden(es) con anticipo 50%
                  </p>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 min-w-0">
                  <p className="text-amber-800 text-xs font-black uppercase">Retenidas (Sin Anticipo)</p>
                  <p className="font-heading font-black text-amber-700 text-2xl break-words mt-1">
                    {pendingOrders.length}
                  </p>
                  <p className="text-amber-700 text-xs font-bold mt-1">
                    Bloqueadas antes de cocina [PB-08]
                  </p>
                </div>

                <div className="bg-pizza/10 border-2 border-pizza rounded-2xl p-4 min-w-0">
                  <p className="text-pizza text-xs font-black uppercase">
                    Pérdida Financiera Total [PB-12]
                  </p>
                  <p className="font-heading font-black text-pizza text-2xl break-words mt-1">
                    -${totalFinancialLoss.toFixed(2)} MXN
                  </p>
                  <p className="text-pizza text-xs font-bold mt-1">
                    {cancelledOrders.length} cancelada(s) / pedido(s) fantasma
                  </p>
                </div>
              </div>

              {/* Tabla Desglosada de Incidencias / Cancelaciones / Pedidos Fantasma */}
              <div>
                <h4 className="font-heading font-bold text-carbon text-lg mb-2">
                  Desglose de Cancelaciones, Pedidos Fantasma y Entregas No Concretadas
                </h4>
                <div className="overflow-x-auto border border-corteza rounded-2xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-masa border-b border-corteza text-carbon font-black">
                        <th className="p-3">Folio</th>
                        <th className="p-3">Cliente / Teléfono</th>
                        <th className="p-3">Vendedor [PB-09]</th>
                        <th className="p-3">Estatus / Tipo</th>
                        <th className="p-3">Motivo / Incidencia</th>
                        <th className="p-3 text-right">Anticipo</th>
                        <th className="p-3 text-right">Total</th>
                        <th className="p-3 text-right">Pérdida ($ MXN)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-corteza">
                      {orders.map(o => (
                        <tr
                          key={o.id}
                          className={o.status === 'cancelled' ? 'bg-pizza/5 font-semibold' : ''}
                        >
                          <td className="p-3 font-black text-carbon">#{o.id}</td>
                          <td className="p-3">
                            <p className="font-bold text-carbon">{o.address.fullName}</p>
                            <p className="text-ceniza">{o.address.phone}</p>
                          </td>
                          <td className="p-3 font-bold text-carbon">
                            {o.seller.id} · {o.seller.name}
                          </td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded-full font-black text-[10px] uppercase ${
                                o.status === 'cancelled'
                                  ? 'bg-pizza text-white'
                                  : o.status === 'delivered'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-masa-dk text-carbon'
                              }`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="p-3 text-ceniza max-w-xs">
                            {o.cancellationNotes || 'Operación normal sin incidencia'}
                          </td>
                          <td className="p-3 text-right font-bold">
                            ${o.deposit.amountPaid.toFixed(2)}
                          </td>
                          <td className="p-3 text-right font-bold">
                            ${o.total.toFixed(2)}
                          </td>
                          <td
                            className={`p-3 text-right font-black ${
                              o.financialLoss > 0 ? 'text-pizza' : 'text-ceniza'
                            }`}
                          >
                            ${o.financialLoss.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 5: CATÁLOGO DE PIZZAS ── */}
        {tab === 'menu' && (
          <div className="space-y-3">
            <h3 className="font-heading font-bold text-carbon text-xl">Catálogo Activo de Pizzas</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pizzas.map(p => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-corteza flex items-center gap-3 p-3 shadow-sm"
                >
                  <img
                    src={p.photo}
                    alt={p.name}
                    className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-masa-dk"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-carbon truncate">{p.name}</p>
                    <p className="text-ceniza text-xs capitalize font-bold">{p.category}</p>
                    <p className="text-pizza font-black text-lg">${p.price}</p>
                  </div>
                  <span className="text-xs font-black text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                    Activa
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// LOYALTY VIEW (Conserva identidad original Club VIP)
// ─────────────────────────────────────────────────────────────
function LoyaltyView() {
  const pts = 340
  const next = 500
  const visits = 7
  return (
    <div className="px-4 py-5 flex flex-col gap-5">
      <div className="bg-pizza rounded-3xl p-6 text-white relative overflow-hidden shadow-md">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/5 rounded-full" />
        <div className="absolute right-4 -bottom-14 w-52 h-52 bg-white/5 rounded-full" />
        <p className="text-white/60 text-sm font-semibold uppercase tracking-wider">Puntos acumulados</p>
        <p className="font-heading font-black text-7xl mt-0.5 relative z-10 leading-none">{pts}</p>
        <p className="text-white/75 text-sm mt-1 font-bold">Ana García · Nivel VIP ⭐</p>
        <div className="mt-5 relative z-10">
          <div className="flex justify-between text-xs font-bold text-white mb-1.5">
            <span>Progreso hacia pizza gratis</span>
            <span>
              {pts}/{next} pts
            </span>
          </div>
          <div className="h-2.5 bg-black/20 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full" style={{ width: `${(pts / next) * 100}%` }} />
          </div>
          <p className="text-white/80 text-xs mt-1.5 font-semibold">
            {next - pts} puntos más para tu próxima pizza gratis 🎉
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-carbon">Tarjeta de visitas</h3>
          <span className="text-ceniza text-sm font-bold">{visits}/10</span>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className={`aspect-square rounded-xl flex items-center justify-center text-xl transition-all ${
                i < visits ? 'bg-pizza shadow-sm scale-105' : 'bg-masa-dk/50'
              }`}
            >
              {i < visits ? '🍕' : <span className="text-ceniza/40 text-xs">○</span>}
            </div>
          ))}
        </div>
        <p className="text-ceniza text-xs mt-3 text-center font-semibold">
          {10 - visits} visitas más y tu próxima pizza es GRATIS
        </p>
      </div>
    </div>
  )
}
