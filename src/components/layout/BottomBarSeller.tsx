export function BottomBarSeller() {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-carbon px-4 py-3 z-40">
      <div className="text-white">
        <p className="text-xs text-white/60">Vendedor Activo</p>
        <p className="font-black text-sm">VEND-04 · Erick G.</p>
      </div>
      <button className="bg-ember text-white px-4 py-2 rounded-xl font-black">+ Capturar Pedido</button>
    </nav>
  )
}