interface BottomBarAdminProps {
  adminTab: string
  setTab: (t: string) => void
}

export function BottomBarAdmin({ adminTab, setTab }: BottomBarAdminProps) {
  const tabs = [['validation', 'Anticipos'], ['cashbox', 'Caja'], ['support', 'Soporte'], ['reports', 'Reportes'], ['menu', 'Menú']]
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-pizza px-3 py-2.5 z-40">
      <div className="grid grid-cols-5 gap-1">
        {tabs.map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)} className={`py-2 px-1 rounded-xl text-[11px] font-black truncate ${adminTab === t ? 'bg-white text-pizza' : 'bg-pizza-dark text-white/85'}`}>
            {l}
          </button>
        ))}
      </div>
    </nav>
  )
}