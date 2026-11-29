interface BottomBarDriverProps {
  driverTab: string
  setDriverTab: (t: string) => void
  readyCount: number
  onWayCount: number
}

export function BottomBarDriver({ driverTab, setDriverTab, readyCount, onWayCount }: BottomBarDriverProps) {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-carbon px-4 py-3 z-40">
      <span className="text-white font-black text-sm">Reparto [PB-05]</span>
      <div className="flex gap-2">
        <button onClick={() => setDriverTab('ready')} className={`px-3 py-1 rounded-full text-xs font-black ${driverTab === 'ready' ? 'bg-ember text-white' : 'bg-white/10 text-white/70'}`}>
          {readyCount} Por salir
        </button>
        <button onClick={() => setDriverTab('on_way')} className={`px-3 py-1 rounded-full text-xs font-black ${driverTab === 'on_way' ? 'bg-blue-600 text-white' : 'bg-white/10 text-white/70'}`}>
          {onWayCount} En camino
        </button>
      </div>
    </nav>
  )
}