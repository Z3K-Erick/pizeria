import type { Order } from '../../types/pizzeria'

interface DriverDeliveryViewProps {
  orders: Order[]
  tab: 'ready' | 'on_way' | 'history'
  setTab: (t: 'ready' | 'on_way' | 'history') => void
  availableDrivers: number
  onStartRoute: (orderId: string) => void
  onCompleteDelivery: (orderId: string) => void
  onReportIncident: (orderId: string, notes: string) => void
}

export function DriverDeliveryView({ orders, tab, setTab, availableDrivers, onStartRoute, onCompleteDelivery, onReportIncident }: DriverDeliveryViewProps) {
  const shown = orders.filter((o) => o.status === tab)
  return (
    <div className="p-4 space-y-4">
      <h2 className="font-heading font-black text-carbon text-xl">Repartos [PB-05]</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {shown.map((o) => (
          <div key={o.id} className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
            <span className="font-bold text-carbon">#{o.id}</span>
            <button onClick={() => onStartRoute(o.id)} className="bg-ember text-white py-2 rounded-xl font-black mt-2 w-full">
              Iniciar Ruta
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}