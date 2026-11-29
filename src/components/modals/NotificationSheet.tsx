import { Ic } from '../common/IconLibrary'

interface NotificationSheetProps {
  onClose: () => void
}

export function NotificationSheet({ onClose }: NotificationSheetProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-bold text-carbon text-xl mb-4">Notificaciones</h3>
        <p className="text-ceniza text-sm">Sin notificaciones registradas.</p>
      </div>
    </div>
  )
}