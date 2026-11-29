import type { Order, Pizza } from '../../types/pizzeria'

interface HomeViewProps {
  name: string
  orders: Order[]
  goMenu: () => void
  goTracking: (orderId?: string) => void
  goSupport: () => void
  goLoyalty: () => void
  onOrderPizza: (p: Pizza) => void
}

export function HomeView({
  name,
  orders,
  goMenu,
  goTracking,
  goSupport,
  goLoyalty,
  onOrderPizza,
}: HomeViewProps) {
  const activeOrders = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  )

  return (
    <div>
      <div className="relative h-56 sm:h-64 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1000&h=500&fit=crop&auto=format"
          alt="Pizza al horno"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-carbon/80 via-carbon/30 to-transparent" />
        <div className="absolute bottom-0 left-0 p-5 sm:p-6">
          <p className="text-white/80 text-xs sm:text-sm font-bold">
            Hola de nuevo, {name} · Servicio a Domicilio Validado
          </p>
          <h1 className="font-heading font-black text-white text-3xl sm:text-4xl leading-tight">
            ¿Qué pizza artesanal
            <br />
            pediremos hoy?
          </h1>
        </div>
      </div>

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

      <div className="mt-6 px-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading font-bold text-carbon text-xl">Las Favoritas del Horno</h2>
          <button onClick={goMenu} className="text-pizza text-sm font-black">
            Ver catálogo completo →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { id: '1', name: 'Margherita Clásica', price: 120, category: 'clasica' as const, description: 'Salsa de tomate artesanal, mozzarella fresca y albahaca al horno', photo: '', defaultIngredients: [], tag: 'Más pedida' },
            { id: '2', name: 'Pepperoni Especial', price: 145, category: 'clasica' as const, description: 'Doble mozzarella derretida, pepperoni importado y salsa secreta', photo: '', defaultIngredients: [], tag: 'Favorita' },
            { id: '3', name: 'Quattro Stagioni', price: 155, category: 'especial' as const, description: 'Jamón serrano, champiñones salteados, alcachofas y aceitunas', photo: '', defaultIngredients: [] },
            { id: '4', name: 'Hawaiana Caramelizada', price: 135, category: 'especial' as const, description: 'Jamón ahumado, piña caramelizada y mozzarella premium', photo: '', defaultIngredients: [], tag: 'Nueva' },
          ].map((p) => (
            <div
              key={p.id}
              onClick={() => onOrderPizza(p as Pizza)}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-corteza active:scale-95 transition-transform cursor-pointer flex flex-col"
            >
              <div className="relative">
                <div className="w-full h-36 bg-masa-dk flex items-center justify-center">
                  <span className="text-2xl">🍕</span>
                </div>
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