import { useState } from 'react'
import type { Role } from '../../types/pizzeria'
import { Ic } from '../common/IconLibrary'

interface StaffAuthModalProps {
  onClose: () => void
  onLoginAs: (r: Role) => void
}

export function StaffAuthModal({ onClose, onLoginAs }: StaffAuthModalProps) {
  const [pin, setPin] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  function handleAccess() {
    if (pin === '1111') onLoginAs('seller')
    else if (pin === '1234') onLoginAs('kitchen')
    else if (pin === '5555') onLoginAs('driver')
    else if (pin === '9999') onLoginAs('admin')
    else setErrorMsg('PIN inválido')
  }

  return (
    <div className="fixed inset-0 z-[110] bg-carbon/90 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-xs p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-ceniza">
          <Ic n="close" />
        </button>
        <div className="text-center mb-5">
          <h2 className="font-heading font-black text-carbon text-xl">Acceso de Personal</h2>
          <p className="text-ceniza text-xs mt-1">PINs: 1111 Vendedor · 1234 Cocina · 5555 Repartidor · 9999 Admin</p>
        </div>
        <input
          type="password"
          placeholder="PIN"
          value={pin}
          onChange={(e) => { setPin(e.target.value); setErrorMsg('') }}
          className="w-full bg-masa border border-corteza rounded-xl px-4 py-3 text-carbon font-black text-center mb-3 text-lg focus:outline-none focus:border-carbon"
        />
        {errorMsg && <p className="text-xs font-bold text-pizza bg-pizza/10 p-2 mb-3 text-center">{errorMsg}</p>}
        <button onClick={handleAccess} className="w-full bg-carbon text-white py-3.5 rounded-xl font-black">
          Autenticar Perfil
        </button>
      </div>
    </div>
  )
}