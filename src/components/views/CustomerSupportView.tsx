import type { Order, SupportTicket } from '../../types/pizzeria'

interface CustomerSupportViewProps {
  orders: Order[]
  tickets: SupportTicket[]
  defaultOrderId: string
  onCreateTicket: (orderId: string, category: string, subject: string, description: string) => SupportTicket
}

export function CustomerSupportView({ orders, tickets, defaultOrderId, onCreateTicket }: CustomerSupportViewProps) {
  return (
    <div className="p-4 space-y-4">
      <h2 className="font-heading font-bold text-carbon text-xl">Mesa de Ayuda [PB-07]</h2>
      <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
        <p className="text-ceniza text-sm">Envía tu consulta y un agente te asignará un folio.</p>
      </div>
      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="p-3 bg-masa rounded-xl border border-corteza">
            <p className="font-bold text-carbon">#{t.id} · {t.subject}</p>
            <p className="text-ceniza text-xs">{t.status}</p>
          </div>
        ))}
      </div>
    </div>
  )
}