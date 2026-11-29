import type { Role } from '../../types/pizzeria'
import { Ic } from '../common/IconLibrary'

interface RoleSwitcherSheetProps {
  onClose: () => void
  setRole: (r: Role) => void
}

export function RoleSwitcherSheet({ onClose, setRole }: RoleSwitcherSheetProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-bold text-carbon text-xl mb-4">Cambiar Rol</h3>
        {(['customer', 'seller', 'admin', 'kitchen', 'driver'] as Role[]).map((r) => (
          <button
            key={r}
            onClick={() => { setRole(r); onClose() }}
            className="w-full py-3 px-4 rounded-xl text-left border border-corteza mb-2"
          >
            {r}
          </button>
        ))}
      </div>
    </div>
  )
}