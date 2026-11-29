interface BottomBarKitchenProps {
  kitchenTab: string
  setKitchenTab: (t: string) => void
  preparingCount: number
  readyCount: number
}

export function BottomBarKitchen({ kitchenTab, setKitchenTab, preparingCount, readyCount }: BottomBarKitchenProps) {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-carbon px-4 py-3 z-40">
      <span className="text-white font-black text-sm">Cocina [PB-08]</span>
      <div className="flex gap-2">
        <button onClick={() => setKitchenTab('preparing')} className={`px-3 py-1 rounded-full text-xs font-black ${kitchenTab === 'preparing' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white/70'}`}>
          {preparingCount} En Prep.
        </button>
        <button onClick={() => setKitchenTab('ready')} className={`px-3 py-1 rounded-full text-xs font-black ${kitchenTab === 'ready' ? 'bg-green-600 text-white' : 'bg-white/10 text-white/70'}`}>
          {readyCount} Listos
        </button>
      </div>
    </nav>
  )
}