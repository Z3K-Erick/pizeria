import { Ic } from '../common/IconLibrary'

interface BottomNavCustomerProps {
  cview: string
  setCview: (v: string) => void
}

export function BottomNavCustomer({ cview, setCview }: BottomNavCustomerProps) {
  const items = [['home', 'Inicio', 'home'], ['menu', 'Menú', 'menu'], ['tracking', 'Rastreo', 'track'], ['support', 'Soporte', 'support'], ['loyalty', 'VIP', 'star']]
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-corteza z-40">
      <div className="flex">
        {items.map(([v, label, icon]) => (
          <button key={v} onClick={() => setCview(v)} className="flex-1 flex flex-col items-center py-2">
            <Ic n={icon} />
            <span className="text-[10px] font-bold">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}