import { useState } from 'react'
import type { Pizza, Order, PizzaSizeId, CrustId, SellerProfile, Role } from '../../types/pizzeria'
import { PIZZA_SIZES, CRUST_OPTIONS, EXTRA_INGREDIENTS } from '../../data/seedData'
import { Ic } from '../common/IconLibrary'

interface OrderCaptureModalProps {
  pizza: Pizza
  role: Role
  activeSeller: SellerProfile
  onClose: () => void
  onConfirm: (o: Order) => void
  onGoToTracking: (orderId: string) => void
}

export function OrderCaptureModal({ pizza, role, activeSeller, onClose, onConfirm, onGoToTracking }: OrderCaptureModalProps) {
  const [qty, setQty] = useState(1)
  const [selectedSize, setSelectedSize] = useState<PizzaSizeId | ''>('mediana')
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null)

  const sizeObj = PIZZA_SIZES.find((s) => s.id === selectedSize)
  const unitPrice = pizza.price + (sizeObj ? sizeObj.priceModifier : 0)
  const total = unitPrice * qty

  function handleSubmit() {
    if (!sizeObj) return
    const now = Date.now()
    const newOrder: Order = {
      id: `PZ-${Math.floor(100 + Math.random() * 900)}`,
      items: [{ pizzaId: pizza.id, name: pizza.name, qty, basePrice: pizza.price, size: sizeObj.id, sizeLabel: sizeObj.label, crust: 'tradicional', crustLabel: 'Tradicional', extraIngredients: [], removedIngredients: [], unitPrice }],
      status: 'received', createdAt: now, updatedAt: now, total, depositRequired: total * 0.5,
      deposit: { confirmed: false, amountRequired: total * 0.5, amountPaid: 0, folio: '' },
      validatedByCoordinator: false,
      address: { fullName: 'Cliente', phone: '5555555555', street: 'Calle', number: '1', neighborhood: 'Colonia', visualReferences: 'Ref' },
      seller: { id: activeSeller.id, name: activeSeller.name, channel: 'Web / App Cliente' },
      payMethod: 'transfer', financialLoss: 0,
    }
    onConfirm(newOrder)
    setCreatedOrder(newOrder)
  }

  if (createdOrder) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 text-center">
          <h2 className="font-bold text-carbon text-xl">Folio #{createdOrder.id} Registrado</h2>
          <p className="text-ceniza text-sm">Total: ${createdOrder.total.toFixed(2)} MXN</p>
          <button onClick={() => onGoToTracking(createdOrder.id)} className="bg-pizza text-white px-4 py-2 rounded-xl font-black mt-4">
            Ver Rastreo
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center p-4">
      <div className="bg-white rounded-t-3xl w-full max-w-md p-6">
        <h2 className="font-heading font-bold text-carbon text-xl">{pizza.name}</h2>
        <p className="text-pizza font-black">${unitPrice} c/u</p>
        <div className="mt-4 flex gap-2">
          {PIZZA_SIZES.map((s: { id: string; label: string; priceModifier: number }) => (
            <button key={s.id} onClick={() => setSelectedSize(s.id as PizzaSizeId)} className={`px-3 py-1 rounded-xl text-xs font-bold ${selectedSize === s.id ? 'bg-pizza text-white' : 'bg-masa text-carbon border border-corteza'}`}>
              {s.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-ceniza text-xs">Total: ${total.toFixed(2)} · Anticipo 50%: ${(total * 0.5).toFixed(2)}</p>
        <button onClick={handleSubmit} disabled={!selectedSize} className={`w-full py-3 rounded-xl font-black ${selectedSize ? 'bg-pizza text-white' : 'bg-corteza text-ceniza'}`}>
          {selectedSize ? 'Confirmar Pedido' : 'Selecciona tamaño'}
        </button>
      </div>
    </div>
  )
}