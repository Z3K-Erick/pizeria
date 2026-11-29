import type { Order } from '../../types/pizzeria'

interface KitchenUnifiedBoardProps {
  orders: Order[]
  tab: 'preparing' | 'ready'
  setTab: (t: 'preparing' | 'ready') => void
  onMarkReady: (orderId: string) => void
}

export function KitchenUnifiedBoard({ orders, tab, setTab, onMarkReady }: KitchenUnifiedBoardProps) {
  const filtered = orders.filter((o) => o.validatedByCoordinator && o.status === tab)
  return (
    <div className="p-4 space-y-4">
      <h2 className="font-heading font-black text-carbon text-xl">Bitácora Cocina [PB-08]</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((o) => (
          <div key={o.id} className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
            <span className="font-bold text-carbon">#{o.id}</span>
            <button onClick={() => onMarkReady(o.id)} className="bg-blue-600 text-white py-2 rounded-xl font-black mt-2 w-full">
              Listo para Repartidor
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}