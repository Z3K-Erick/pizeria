export function LoyaltyView() {
  return (
    <div className="p-4 space-y-4">
      <div className="bg-pizza rounded-3xl p-6 text-white shadow-md">
        <p className="text-white/60 text-sm font-semibold uppercase tracking-wider">
          Puntos acumulados
        </p>
        <p className="font-heading font-black text-7xl mt-0.5">340</p>
        <p className="text-white/75 text-sm mt-1 font-bold">Ana García · Nivel VIP ⭐</p>
      </div>
      <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
        <h3 className="font-bold text-carbon text-lg mb-3">Club VIP</h3>
        <p className="text-ceniza text-sm">Sistema de lealtad para clientes frecuentes</p>
      </div>
    </div>
  )
}