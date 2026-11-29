import type { Order, SupportTicket, Pizza } from '../../types/pizzeria'

type AdminTab = 'validation' | 'cashbox' | 'support' | 'reports' | 'menu'

interface AdminCoordinatorPanelProps {
  tab: AdminTab
  setTab: (t: AdminTab) => void
  pizzas: Pizza[]
  orders: Order[]
  tickets: SupportTicket[]
  availableDrivers: number
  setAvailableDrivers: (n: number) => void
  onConfirmDeposit: (orderId: string, amountPaid: number, folio: string, receiptFileName?: string) => void
  onCancelOrder: (orderId: string, reason: string, notes: string, customLoss?: number) => void
  onRespondTicket: (ticketId: string, responseText: string, resolve: boolean) => void
}

export function AdminCoordinatorPanel({ tab, setTab, pizzas, orders, tickets, availableDrivers, setAvailableDrivers, onConfirmDeposit, onCancelOrder, onRespondTicket }: AdminCoordinatorPanelProps) {
  const pending = orders.filter((o) => o.status === 'received')
  return (
    <div className="p-4 space-y-4">
      <h2 className="font-heading font-black text-carbon text-xl">Panel Coordinador</h2>
      {tab === 'validation' && (
        <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
          <h3 className="font-bold text-carbon">Órdenes Pendiente de Anticipo</h3>
          {pending.length === 0 ? <p>Sin pendientes</p> : pending.map((o) => (
            <div key={o.id} className="p-3 bg-masa rounded-xl border border-corteza">
              <span className="font-bold text-carbon">#{o.id}</span>
              <button onClick={() => onConfirmDeposit(o.id, o.depositRequired, 'FOLIO')} className="bg-green-600 text-white py-1 px-3 rounded font-black mt-2">Confirmar 50%</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}