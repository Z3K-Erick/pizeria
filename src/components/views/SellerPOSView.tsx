import type { Pizza, Order, SellerProfile } from '../../types/pizzeria'

interface SellerPOSViewProps {
  pizzas: Pizza[]
  orders: Order[]
  activeSeller: SellerProfile
  setActiveSeller: (s: SellerProfile) => void
  onSelectPizza: (p: Pizza) => void
}

export function SellerPOSView({ pizzas, orders, activeSeller, setActiveSeller, onSelectPizza }: SellerPOSViewProps) {
  return (
    <div className="p-4 space-y-4">
      <div className="bg-carbon text-white rounded-2xl p-4 shadow-sm">
        <p className="font-black text-sm">{activeSeller.id} · {activeSeller.name}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {pizzas.map((p) => (
          <button key={p.id} onClick={() => onSelectPizza(p)} className="bg-masa border border-corteza rounded-xl p-3 text-center">
            <span className="text-2xl">🍕</span>
            <p className="font-bold text-carbon">{p.name}</p>
            <p className="text-pizza font-black">${p.price}</p>
          </button>
        ))}
      </div>
    </div>
  )
}