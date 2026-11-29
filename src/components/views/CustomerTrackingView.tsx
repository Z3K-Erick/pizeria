import type { Order } from '../../types/pizzeria'

interface CustomerTrackingViewProps {
  orders: Order[]
  trackedOrderId: string
  setTrackedOrderId: (id: string) => void
  availableDrivers: number
  setAvailableDrivers: (n: number) => void
  nowMs: number
  onOpenSupport: () => void
}

export function CustomerTrackingView({ orders, trackedOrderId, setTrackedOrderId, availableDrivers, setAvailableDrivers, nowMs, onOpenSupport }: CustomerTrackingViewProps) {
  const order = orders.find((o) => o.id === trackedOrderId)
  if (!order) return <div className="p-4">Pedido no encontrado</div>
  return (
    <div className="p-4 space-y-4">
      <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
        <h2 className="font-heading font-black text-carbon text-xl">Orden #{order.id}</h2>
        <p className="text-ceniza text-xs">{order.address.fullName} · +52 {order.address.phone}</p>
        <p className="text-pizza font-black">{order.status}</p>
        <p className="text-ceniza text-xs">${order.total.toFixed(2)} MXN</p>
      </div>
    </div>
  )
}