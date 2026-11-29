import type { Pizza } from '../../types/pizzeria'

interface MenuViewProps {
  pizzas: Pizza[]
  filter: 'all' | 'clasica' | 'especial'
  setFilter: (f: 'all' | 'clasica' | 'especial') => void
  onOrderPizza: (p: Pizza) => void
}

export function MenuView({ pizzas, filter, setFilter, onOrderPizza }: MenuViewProps) {
  const shown = pizzas.filter((p) => filter === 'all' || p.category === filter)
  return (
    <div className="p-4 space-y-4">
      <h2 className="font-heading font-bold text-carbon text-lg">Catálogo de Pizzas</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {shown.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-corteza p-4 shadow-sm flex flex-col">
            <span className="text-4xl">🍕</span>
            <p className="font-bold text-carbon">{p.name}</p>
            <p className="text-ceniza text-xs">{p.description}</p>
            <p className="text-pizza font-black">${p.price}</p>
            <button onClick={() => onOrderPizza(p)} className="bg-pizza text-white py-2 rounded-xl font-black mt-2">
              Pedir
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}