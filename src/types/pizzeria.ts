export type Role = 'customer' | 'seller' | 'admin' | 'kitchen' | 'driver'

export type CView = 'home' | 'menu' | 'tracking' | 'support' | 'loyalty'

export type OrderStatus =
  | 'received'     // Recibido (pendiente de anticipo 50%)
  | 'preparing'    // En preparación (anticipo validado por coordinador)
  | 'ready'        // Listo para entrega (cocina terminó, esperando repartidor)
  | 'on_way'       // En camino (repartidor inició ruta -> dispara Push/SMS PB-05)
  | 'delivered'    // Entregado (concluido con éxito)
  | 'cancelled'    // Cancelado / Pedido fantasma / No entregado (genera pérdida PB-12)

export type CancellationReason =
  | 'ghost_no_deposit'     // Pedido fantasma (sin anticipo del 50%)
  | 'delivery_unreachable' // Incidencia en entrega (cliente no salió / domicilio no localizado)
  | 'customer_cancelled'   // Cancelado por cliente tras producción

export type PizzaSizeId = 'individual' | 'mediana' | 'familiar'
export type CrustId = 'tradicional' | 'orilla_queso' | 'crujiente_ajo'

export interface SizeOption {
  id: PizzaSizeId
  label: string
  slices: string
  diameter: string
  priceModifier: number
}

export interface CrustOption {
  id: CrustId
  label: string
  priceModifier: number
}

export interface IngredientOption {
  id: string
  name: string
  price: number
}

export interface Pizza {
  id: string
  name: string
  description: string
  price: number
  photo: string
  tag?: string
  category: 'clasica' | 'especial'
  defaultIngredients: string[]
}

export interface OrderItem {
  pizzaId: string
  name: string
  qty: number
  basePrice: number
  size: PizzaSizeId
  sizeLabel: string
  crust: CrustId
  crustLabel: string
  extraIngredients: { id: string; name: string; price: number }[]
  removedIngredients: string[]
  unitPrice: number
}

export interface CustomerAddress {
  fullName: string
  phone: string // Exactamente 10 dígitos numéricos [PB-01]
  street: string
  number: string
  neighborhood: string
  visualReferences: string // Referencias visuales obligatorias [PB-01, PB-11]
  coordinates?: string
}

export interface DepositRecord {
  confirmed: boolean
  amountRequired: number // 50% del total [PB-02]
  amountPaid: number
  folio: string
  receiptFileName?: string
  validatedBy?: string
  validatedAt?: number
}

export interface SellerSignature {
  id: string
  name: string
  channel: 'Web / App Cliente' | 'Mostrador / Teléfono'
}

export interface Order {
  id: string
  items: OrderItem[]
  status: OrderStatus
  createdAt: number
  updatedAt: number
  total: number
  depositRequired: number // 50% obligatorio [PB-02]
  deposit: DepositRecord
  validatedByCoordinator: boolean // [PB-08] Solo true tras validar anticipo 50%
  address: CustomerAddress
  seller: SellerSignature // [PB-09] Control de vendedor responsable
  payMethod: 'transfer' | 'card' | 'cash_deposit'
  assignedDriverId?: string
  assignedDriverName?: string
  dispatchedAt?: number
  deliveredAt?: number
  cancelledAt?: number
  cancellationReason?: CancellationReason
  cancellationNotes?: string
  financialLoss: number // [PB-12] Pérdida financiera en MXN si se cancela/no se entrega
}

export interface AppNotification {
  id: string
  orderId: string
  type: 'order_received' | 'deposit_confirmed' | 'on_way_alert' | 'support_update' | 'order_incident'
  channel: 'Sistema / Push' | 'SMS / Push Cliente' | 'Bitácora Cocina' | 'Mesa de Ayuda'
  title: string
  summary: string
  recipientPhone?: string
  createdAt: number
  read: boolean
}

export interface SupportTicket {
  id: string // Ej. SUP-301 [PB-07]
  orderId: string
  customerName: string
  customerPhone: string
  category: 'demora' | 'pedido_incompleto' | 'cambio_domicilio' | 'otro'
  subject: string
  description: string
  assignedAgent: string // Ej. Agente Sofía M. [PB-07]
  status: 'open' | 'in_progress' | 'resolved'
  createdAt: number
  updatedAt: number
  adminResponse?: string
}

export interface SellerProfile {
  id: string
  name: string
  shift: string
}
