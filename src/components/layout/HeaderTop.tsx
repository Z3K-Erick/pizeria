import type { Role } from '../../types/pizzeria'
import { Ic } from '../common/IconLibrary'

interface HeaderTopProps {
  role: Role
  setRole: (r: Role) => void
  setRoleSheet: (v: boolean) => void
  setNotifSheet: (v: boolean) => void
  unreadCount: number
  roleSheet: boolean
  notifSheet: boolean
}

export function HeaderTop({
  role,
  setRole,
  setRoleSheet,
  setNotifSheet,
  unreadCount,
  roleSheet,
  notifSheet,
}: HeaderTopProps) {
  return (
    <>
      {roleSheet && <div>Role Sheet</div>}
      {notifSheet && <div>Notification Sheet</div>}
      <header className="bg-white border-b border-corteza px-4 pb-3 flex flex-wrap items-center justify-between gap-2 sticky top-0 z-40">
        <div className="flex gap-2.5 items-center">
          <button onClick={() => setRoleSheet(true)} className="bg-masa px-3 py-1.5 rounded-2xl border border-corteza">
            <Ic n="user" />
            <span>{role}</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setNotifSheet(true)} className="bg-masa border border-corteza text-carbon p-2 rounded-xl">
            <Ic n="bell" />
            {unreadCount > 0 && <span className="bg-pizza text-white text-[10px] w-4 h-4 rounded-full">{unreadCount}</span>}
          </button>
        </div>
      </header>
    </>
  )
}