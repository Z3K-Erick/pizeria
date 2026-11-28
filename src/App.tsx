import { useState } from 'react'
import type { ReactNode } from 'react'

// ─── Types ──────────────────────────────────────────────────
type Role = 'guest' | 'customer' | 'staff' | 'admin'
type CView = 'home' | 'menu' | 'loyalty'

interface Pizza {
  id: string; name: string; description: string; price: number
  photo: string; tag?: string; category: string
}
interface Order {
  id: string
  items: { name: string; qty: number, price: number }[]
  type: 'dine-in' | 'pickup'; pickupTime?: string
  status: 'new' | 'preparing' | 'ready'
  createdAt: number; total: number; customer: string
}

// ─── Static Data ────────────────────────────────────────────
const PIZZAS: Pizza[] = [
  { id:'1', name:'Margherita Clásica', description:'Salsa de tomate artesanal, mozzarella fresca y albahaca al horno', price:120, photo:'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&h=420&fit=crop&auto=format', tag:'Más pedida', category:'clasica' },
  { id:'2', name:'Pepperoni Especial', description:'Doble mozzarella derretida, pepperoni importado y salsa secreta', price:145, photo:'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=420&fit=crop&auto=format', tag:'Favorita', category:'clasica' },
  { id:'3', name:'Quattro Stagioni', description:'Jamón serrano, champiñones salteados, alcachofas y aceitunas', price:155, photo:'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&h=420&fit=crop&auto=format', category:'especial' },
  { id:'4', name:'Hawaiana Caramelizada', description:'Jamón ahumado, piña caramelizada y mozzarella premium', price:135, photo:'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&h=420&fit=crop&auto=format', tag:'Nueva', category:'especial' },
]

const INIT_ORDERS: Order[] = [
  { id:'P-001', items:[{name:'Margherita Clásica', qty:2, price: 120}], type:'dine-in', status:'new', createdAt:Date.now()-4*60000, total:240, customer:'Mesa 3' },
  { id:'P-002', items:[{name:'Pepperoni Especial', qty:1, price: 145},{name:'Quattro Stagioni', qty:1, price: 155}], type:'pickup', pickupTime:'19:30', status:'preparing', createdAt:Date.now()-11*60000, total:300, customer:'Ana García' },
]

const PICKUP_TIMES = ['15:00','15:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30']

// ─── Helpers ────────────────────────────────────────────────
function minsAgo(ts: number) {
  const m = Math.floor((Date.now()-ts)/60000)
  return m < 1 ? 'Ahora' : `Hace ${m} min`
}

// ─── Icon Library ───────────────────────────────────────────
const ICONS: Record<string, ReactNode> = {
  home:   <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>,
  menu:   <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>,
  star:   <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>,
  check:  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  clock:  <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5"><path d="M12 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>,
  user:   <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>,
  edit:   <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
  close:  <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
  lock:   <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10zm-6-3c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"/></svg>
}
function Ic({ n }: { n: string }) { return <>{ICONS[n]}</> }

// ─── App ────────────────────────────────────────────────────
export default function App() {
  const [role, setRole]               = useState<Role>('guest')
  const [cview, setCview]             = useState<CView>('home')
  const [orders, setOrders]           = useState<Order[]>(INIT_ORDERS)
  const [roleSheet, setRoleSheet]     = useState(false)
  const [authSheet, setAuthSheet]     = useState(false)
  const [staffLogin, setStaffLogin]   = useState(false)
  
  // Checkout Modal State
  const [checkoutPizza, setCheckoutPizza] = useState<Pizza | null>(null)
  
  const [adminTab, setAdminTab]       = useState<'menu'|'promo'|'stats'>('menu')
  const [staffTab, setStaffTab]       = useState<Order['status']>('new')
  const [menuFilter, setMenuFilter]   = useState<'all'|'clasica'|'especial'>('all')

  function advanceOrder(id: string) {
    setOrders(prev => prev.map(o => {
      if (o.id !== id) return o
      return {...o, status: o.status==='new' ? 'preparing' : 'ready'}
    }))
  }

  function handleOrderConfirmed(order: Order) {
    setOrders(p => [order, ...p])
    // The checkout modal itself handles showing the success + loyalty hook state,
    // so we don't clear `checkoutPizza` immediately in the parent if it's successful, 
    // the modal will render the success screen.
  }

  const isOpen = (() => { const h = new Date().getHours(); return h >= 15 && h < 22 })()

  const ROLE_META: Record<Role, {name:string; label:string}> = {
    guest:    { name:'Invitado',      label:'Cliente'        },
    customer: { name:'Ana García',    label:'Cliente VIP'    },
    staff:    { name:'Carlos Reyes',  label:'Staff · Cocina' },
    admin:    { name:'Lucía Flores',  label:'Administradora' },
  }

  return (
    <div className="max-w-sm mx-auto min-h-screen bg-masa flex flex-col relative">

      {/* ── Role Sheet (Demo/Dev) ── */}
      {roleSheet && (
        <div className="fixed inset-0 z-[100] bg-carbon/60 flex items-end justify-center" onClick={() => setRoleSheet(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-sm p-6 pb-10" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-masa-dk rounded-full mx-auto mb-5" />
            <p className="text-ceniza text-xs font-bold uppercase tracking-widest mb-4">Herramienta de Desarrollo</p>
            {(['guest','customer','staff','admin'] as Role[]).map(r => (
              <button key={r} onClick={() => { setRole(r); setRoleSheet(false); if(r==='guest'||r==='customer') setCview('home') }}
                className={`w-full py-4 px-5 rounded-2xl mb-2.5 text-left flex items-center justify-between transition-all active:scale-95 ${role===r ? 'bg-pizza text-white' : 'bg-masa text-carbon hover:bg-masa-dk'}`}>
                <div>
                  <p className="font-black text-base">{ROLE_META[r].label}</p>
                  <p className={`text-sm ${role===r ? 'text-white/70' : 'text-ceniza'}`}>{ROLE_META[r].name}</p>
                </div>
                {role===r && <span className="bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded-full">Activo</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Staff/Admin Hidden Login ── */}
      {staffLogin && (
        <StaffAuthModal 
          onClose={() => setStaffLogin(false)}
          onLoginAs={(r) => { setRole(r); setStaffLogin(false); setAuthSheet(false); }}
        />
      )}

      {/* ── Customer Auth Sheet ── */}
      {authSheet && (
        <AuthModal 
          onClose={() => setAuthSheet(false)} 
          onLogin={() => { setRole('customer'); setAuthSheet(false) }} 
          onOpenStaff={() => { setAuthSheet(false); setStaffLogin(true); }}
        />
      )}

      {/* ── Direct Checkout Modal ── */}
      {checkoutPizza && (
        <CheckoutModal 
          pizza={checkoutPizza} 
          onClose={() => setCheckoutPizza(null)}
          onConfirm={handleOrderConfirmed}
          isGuest={role === 'guest'}
          customerName={role === 'customer' ? ROLE_META.customer.name : ''}
          onRegisterHook={() => {
            setCheckoutPizza(null);
            setAuthSheet(true);
          }}
        />
      )}

      {/* ── Header ── */}
      <header 
        className="bg-white border-b border-corteza px-4 pb-3 flex items-center justify-between sticky top-0 z-40"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top, 20px))' }}
      >
        <div className="flex gap-2 items-center">
          <button onClick={() => setRoleSheet(true)} className="flex items-center gap-2.5 active:opacity-70">
            <div className="w-9 h-9 rounded-full bg-pizza flex items-center justify-center text-white flex-shrink-0">
              <Ic n="user"/>
            </div>
            <div className="leading-tight text-left">
              <p className="text-ceniza text-[11px] font-semibold">{ROLE_META[role].label}</p>
              <p className="text-carbon text-sm font-black truncate max-w-[100px]">{ROLE_META[role].name}</p>
            </div>
          </button>
          {role === 'guest' && (
            <button onClick={() => setAuthSheet(true)} className="text-[10px] bg-ember text-white px-2 py-1.5 rounded font-bold ml-1 active:scale-95 whitespace-nowrap">
              Iniciar Sesión
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isOpen ? 'bg-green-100 text-green-700' : 'bg-ember/10 text-ember'}`}>
            {isOpen ? '● Abierto' : '○ Cerrado'}
          </span>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 overflow-y-auto pb-24 relative">
        {role === 'staff' && <StaffBoard orders={orders} tab={staffTab} setTab={setStaffTab} advance={advanceOrder}/>}
        {role === 'admin' && <AdminPanel tab={adminTab} pizzas={PIZZAS} orders={orders}/>}
        {(role === 'customer' || role === 'guest') && (
          <>
            {cview==='home'    && <HomeView role={role} name={ROLE_META[role].name} goMenu={() => setCview('menu')} goLoyalty={() => setCview('loyalty')} onOrderPizza={(p) => setCheckoutPizza(p)} />}
            {cview==='menu'    && <MenuView pizzas={PIZZAS} filter={menuFilter} setFilter={setMenuFilter} onOrderPizza={(p) => setCheckoutPizza(p)}/>}
            {cview==='loyalty' && <LoyaltyView role={role} onLogin={() => setAuthSheet(true)} />}
          </>
        )}
      </main>

      {/* ── Bottom Nav: Customer/Guest ── */}
      {(role === 'customer' || role === 'guest') && (
        <nav 
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-sm z-40 bg-white border-t border-corteza"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="flex">
            {([['home','Inicio','home'],['menu','Menú','menu'],['loyalty','Fidelidad','star']] as [CView,string,string][]).map(([v,label,icon]) => (
              <button key={v} onClick={() => setCview(v)}
                className={`flex-1 flex flex-col items-center py-2 gap-0.5 relative transition-colors active:bg-masa ${cview===v ? 'text-pizza' : 'text-ceniza'}`}>
                <Ic n={icon}/>
                <span className="text-[10px] font-bold">{label}</span>
                {cview===v && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-pizza rounded-full"/>}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* ── Bottom Bar: Staff ── */}
      {role === 'staff' && (
        <nav 
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-sm z-40 bg-carbon px-4 py-3 flex items-center justify-between"
          style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <span className="text-white font-black">Modo Cocina</span>
          <div className="flex gap-3">
            {(['new','preparing','ready'] as Order['status'][]).map(s => {
              const count = orders.filter(o=>o.status===s).length
              const colors = {new:'bg-ember text-white',preparing:'bg-blue-500 text-white',ready:'bg-green-500 text-white'}
              const labels = {new:'Nuevos',preparing:'Prep.',ready:'Listos'}
              return count > 0 ? (
                <button key={s} onClick={() => setStaffTab(s)} className={`${colors[s]} px-3 py-1 rounded-full text-xs font-black`}>
                  {count} {labels[s]}
                </button>
              ) : null
            })}
          </div>
        </nav>
      )}

      {/* ── Bottom Bar: Admin ── */}
      {role === 'admin' && (
        <nav 
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-sm z-40 bg-pizza px-4 py-3"
          style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="flex gap-2">
            {([['menu','Menú'],['promo','Promos'],['stats','Resumen']] as ['menu'|'promo'|'stats', string][]).map(([t,l]) => (
              <button key={t} onClick={() => setAdminTab(t)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-black transition-all ${adminTab===t ? 'bg-white text-pizza' : 'bg-pizza-dark text-white/80'}`}>
                {l}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// STAFF/ADMIN SECRET AUTH MODAL
// ─────────────────────────────────────────────────────────────
function StaffAuthModal({ onClose, onLoginAs }: { onClose: () => void, onLoginAs: (r: 'staff'|'admin') => void }) {
  const [pin, setPin] = useState('')
  
  function handleAccess() {
    if (pin === '1234') onLoginAs('staff')
    else if (pin === '9999') onLoginAs('admin')
    else alert('PIN incorrecto. (Usa 1234 para Staff, 9999 para Admin)')
  }

  return (
    <div className="fixed inset-0 z-[80] bg-carbon/90 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-xs p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-ceniza"><Ic n="close" /></button>
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-carbon text-white rounded-full flex items-center justify-center mx-auto mb-3">
            <Ic n="lock" />
          </div>
          <h2 className="font-heading font-black text-carbon text-xl">Acceso Empleados</h2>
          <p className="text-ceniza text-sm mt-1">Ingresa tu PIN de operación</p>
        </div>
        <input 
          type="password" 
          placeholder="PIN" 
          value={pin}
          onChange={e => setPin(e.target.value)}
          className="w-full bg-masa border border-corteza rounded-xl px-4 py-3 text-carbon font-black text-center tracking-[0.5em] mb-4 text-lg focus:outline-none focus:border-carbon" 
        />
        <button onClick={handleAccess} className="w-full bg-carbon text-white py-3.5 rounded-xl font-black text-base shadow-sm active:scale-95 transition-transform">
          Acceder al Tablero
        </button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// CHECKOUT MODAL (Direct 1-tap checkout flow)
// ─────────────────────────────────────────────────────────────
function CheckoutModal({ pizza, onClose, onConfirm, isGuest, customerName, onRegisterHook }: { 
  pizza: Pizza, onClose: () => void, onConfirm: (o: Order) => void, isGuest: boolean, customerName: string, onRegisterHook: () => void 
}) {
  const [qty, setQty] = useState(1)
  const [orderType, setOrderType] = useState<'dine-in'|'pickup'>('dine-in')
  const [pickupTime, setPickupTime] = useState('19:00')
  const [payMethod, setPayMethod] = useState<'cash'|'card'|'transfer'>('cash')
  const [guestName, setGuestName] = useState(customerName)
  const [success, setSuccess] = useState(false)
  const [pointsEarned, setPointsEarned] = useState(0)

  // Enforce constraints
  const isPickup = orderType === 'pickup'
  if (isPickup && payMethod === 'cash') {
    setPayMethod('card') // Auto-switch because pickup requires electronic payment
  }

  const total = pizza.price * qty

  function handleConfirm() {
    if (isGuest && !guestName.trim()) {
      alert('Por favor, ingresa tu nombre para saber a quién entregarle el pedido.')
      return
    }
    
    const pts = Math.floor(total * 0.1) // 1 point per $10
    setPointsEarned(pts)
    setSuccess(true)
    
    // Notify parent to add order to state
    onConfirm({
      id: `P-${Math.floor(Math.random()*1000).toString().padStart(3,'0')}`,
      items: [{name: pizza.name, qty, price: pizza.price}],
      type: orderType, pickupTime: isPickup ? pickupTime : undefined,
      status:'new', createdAt:Date.now(), total, customer: guestName || customerName
    })
  }

  if (success) {
    return (
      <div className="fixed inset-0 z-[60] bg-carbon/90 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl w-full p-8 text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mb-4 animate-bounce">✅</div>
          <h2 className="font-heading font-black text-carbon text-2xl mb-1">¡Pedido enviado!</h2>
          <p className="text-ceniza text-sm mb-6">Enviado directo a la cocina para {guestName || customerName}.</p>
          
          {isGuest ? (
            <div className="bg-pizza/10 border border-pizza/20 rounded-2xl p-5 mb-6 w-full">
              <span className="text-3xl block mb-2">🎁</span>
              <p className="font-black text-pizza text-lg leading-tight">¡Ganaste {pointsEarned} puntos<br/>con esta orden!</p>
              <p className="text-carbon text-xs font-semibold mt-2 mb-4">No los pierdas. Crea una cuenta gratis para guardarlos y ganar pizzas.</p>
              <button onClick={onRegisterHook} className="w-full bg-pizza text-white py-3 rounded-xl font-black text-sm active:scale-95 transition-transform">
                Guardar mis puntos
              </button>
              <button onClick={onClose} className="w-full text-ceniza text-xs font-bold mt-4">
                No, gracias. Terminar
              </button>
            </div>
          ) : (
            <div className="bg-pizza/10 border border-pizza/20 rounded-2xl p-4 mb-6 w-full">
              <span className="text-2xl block mb-1">⭐</span>
              <p className="font-black text-pizza text-base leading-tight">+{pointsEarned} puntos agregados</p>
              <p className="text-carbon text-xs mt-1">Acumulados en tu cuenta VIP.</p>
              <button onClick={onClose} className="w-full bg-pizza text-white py-3 rounded-xl font-black text-sm active:scale-95 transition-transform mt-4">
                Volver al inicio
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] bg-carbon/80 flex items-end justify-center">
      <div className="bg-white rounded-t-3xl w-full max-w-sm max-h-[95vh] flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="px-5 py-4 border-b border-corteza flex items-center justify-between bg-masa">
          <h2 className="font-heading font-black text-carbon text-xl">Tu Pedido</h2>
          <button onClick={onClose} className="text-carbon bg-white rounded-full p-1 shadow-sm"><Ic n="close" /></button>
        </div>

        <div className="overflow-y-auto p-5 pb-8 flex-1">
          {/* Pizza Info */}
          <div className="flex gap-4 items-center mb-6">
            <img src={pizza.photo} alt={pizza.name} className="w-24 h-24 rounded-2xl object-cover bg-masa-dk shadow-sm"/>
            <div className="flex-1">
              <h3 className="font-bold text-carbon text-lg leading-tight">{pizza.name}</h3>
              <p className="text-pizza font-black text-xl mt-1">${pizza.price}</p>
              <div className="flex items-center gap-3 mt-2 bg-masa-dk rounded-xl w-fit p-1">
                <button onClick={() => setQty(q => Math.max(1, q-1))} className="w-8 h-8 rounded-lg bg-white text-carbon flex items-center justify-center font-black text-lg shadow-sm active:scale-90 transition-transform">−</button>
                <span className="font-black text-carbon w-4 text-center">{qty}</span>
                <button onClick={() => setQty(q => q+1)} className="w-8 h-8 rounded-lg bg-pizza text-white flex items-center justify-center font-black text-lg shadow-sm active:scale-90 transition-transform">+</button>
              </div>
            </div>
          </div>

          {/* Guest Name input */}
          {isGuest && (
            <div className="mb-5 bg-masa-dk/30 p-3 rounded-2xl border border-corteza">
              <label className="block text-xs font-bold text-ceniza mb-1.5 uppercase tracking-wider">Nombre para entregar orden</label>
              <input 
                type="text" 
                placeholder="Ej. Juan Pérez" 
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                className="w-full bg-white border border-corteza rounded-xl px-4 py-2.5 text-carbon font-bold focus:outline-none focus:border-pizza"
              />
            </div>
          )}

          {/* Tipo de pedido */}
          <h3 className="font-bold text-carbon text-base mb-3">¿Dónde comerás?</h3>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {([['dine-in','🪑','Comer aquí'],['pickup','🛍️','Para llevar']] as const).map(([t,e,l]) => (
              <button key={t} onClick={() => setOrderType(t)}
                className={`p-3 rounded-2xl border-2 text-center transition-all active:scale-95 ${orderType===t ? 'border-pizza bg-pizza/5' : 'border-corteza bg-white'}`}>
                <span className="text-2xl block mb-1">{e}</span>
                <p className={`font-black text-sm ${orderType===t ? 'text-pizza' : 'text-carbon'}`}>{l}</p>
              </button>
            ))}
          </div>

          {orderType === 'pickup' && (
            <div className="mb-6 animate-slide-up">
              <h3 className="font-bold text-carbon text-base mb-3">Hora de recolección</h3>
              <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 mb-2">
                {PICKUP_TIMES.map(t => (
                  <button key={t} onClick={() => setPickupTime(t)}
                    className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95 ${pickupTime===t ? 'bg-pizza text-white shadow-sm' : 'bg-white border border-corteza text-ceniza'}`}>
                    {t}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-ember font-bold bg-ember/10 px-3 py-2 rounded-xl">⚠️ Pedidos para llevar exigen pago electrónico por seguridad.</p>
            </div>
          )}

          {/* Metodo de Pago */}
          <h3 className="font-bold text-carbon text-base mb-3">Método de pago</h3>
          <div className="flex flex-col gap-2 mb-6">
            {([
              ['cash',     '💵', 'Efectivo',  'Al entregar (solo local)', isPickup],
              ['card',     '💳', 'Tarjeta',   'Pago digital rápido',      false],
            ] as [string,string,string,string,boolean][]).map(([m,e,l,desc,dis]) => (
              <button key={m} onClick={() => !dis && setPayMethod(m as any)} disabled={dis}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all active:scale-95 ${payMethod===m && !dis ? 'border-pizza bg-pizza/5' : 'border-corteza bg-white'} ${dis ? 'opacity-30' : ''}`}>
                <span className="text-xl">{e}</span>
                <div className="flex-1">
                  <p className={`font-bold text-sm ${payMethod===m && !dis ? 'text-pizza' : 'text-carbon'}`}>{l}</p>
                  <p className="text-[10px] text-ceniza font-semibold">{desc}</p>
                </div>
                {payMethod===m && !dis && <div className="w-5 h-5 rounded-full bg-pizza flex items-center justify-center text-white"><Ic n="check"/></div>}
              </button>
            ))}
          </div>

          <button onClick={handleConfirm} className="w-full bg-pizza text-white py-4 rounded-xl font-black text-lg active:scale-95 transition-transform shadow-sm">
            {isGuest ? 'Finalizar Pedido' : 'Pagar y Pedir'} · ${total}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// AUTH MODAL
// ─────────────────────────────────────────────────────────────
function AuthModal({ onClose, onLogin, onOpenStaff }: { onClose: () => void, onLogin: () => void, onOpenStaff: () => void }) {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="fixed inset-0 z-[70] bg-carbon/80 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-ceniza"><Ic n="close" /></button>
        <div className="text-center mb-6 mt-2">
          <span className="text-5xl block mb-2">🍕</span>
          <h2 className="font-heading font-black text-carbon text-2xl">{isLogin ? 'Bienvenido VIP' : 'Club VIP Pizzería'}</h2>
          <p className="text-ceniza text-sm mt-1 font-semibold">{isLogin ? 'Inicia sesión para pedir y sumar puntos' : 'Regístrate opcionalmente y gana pizzas gratis'}</p>
        </div>

        <div className="flex flex-col gap-3 mb-6">
          {!isLogin && (
            <input type="text" placeholder="Nombre completo" className="w-full bg-masa border border-corteza rounded-xl px-4 py-3 text-carbon font-semibold focus:outline-none focus:border-pizza" />
          )}
          <input type="email" placeholder="Correo electrónico / Teléfono" className="w-full bg-masa border border-corteza rounded-xl px-4 py-3 text-carbon font-semibold focus:outline-none focus:border-pizza" />
          <input type="password" placeholder="Contraseña" className="w-full bg-masa border border-corteza rounded-xl px-4 py-3 text-carbon font-semibold focus:outline-none focus:border-pizza" />
        </div>

        <button onClick={onLogin} className="w-full bg-ember text-white py-3.5 rounded-xl font-black text-base shadow-sm mb-4 active:scale-95 transition-transform">
          {isLogin ? 'Ingresar a mi cuenta' : 'Crear mi cuenta'}
        </button>
        
        <div className="w-full h-px bg-corteza mb-4 relative">
          <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-white px-2 text-xs font-bold text-ceniza">o usa Google</span>
        </div>
        
        <button onClick={onLogin} className="w-full bg-white border border-corteza text-carbon py-3 rounded-xl font-bold text-sm shadow-sm mb-6 active:scale-95 transition-transform flex items-center justify-center gap-2">
          <span className="text-lg">G</span> Continuar con Google
        </button>

        <p className="text-center text-sm font-bold text-ceniza mb-6">
          {isLogin ? '¿No tienes cuenta VIP? ' : '¿Ya tienes cuenta? '}
          <button onClick={() => setIsLogin(!isLogin)} className="text-pizza underline underline-offset-2">
            {isLogin ? 'Regístrate aquí' : 'Inicia Sesión'}
          </button>
        </p>

        {/* Hidden staff access at the bottom */}
        <div className="text-center">
          <button onClick={onOpenStaff} className="text-[10px] text-ceniza/50 font-bold uppercase tracking-widest">
            Acceso Interno
          </button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// HOME VIEW
// ─────────────────────────────────────────────────────────────
function HomeView({ role, name, goMenu, goLoyalty, onOrderPizza }: { role: string; name: string; goMenu:()=>void; goLoyalty:()=>void; onOrderPizza: (p: Pizza) => void }) {
  return (
    <div>
      {/* Hero */}
      <div className="relative h-56 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&h=500&fit=crop&auto=format" alt="Pizza al horno" className="w-full h-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-t from-carbon/75 via-carbon/20 to-transparent"/>
        <div className="absolute bottom-0 left-0 p-5">
          <p className="text-white/75 text-sm font-semibold">{role==='guest' ? '¡Bienvenido! 👋' : `Hola de nuevo, ${name} 👋`}</p>
          <h1 className="font-heading font-black text-white text-3xl leading-tight">¿Qué pizza<br/>quieres hoy?</h1>
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-4 mt-4 grid grid-cols-2 gap-3">
        <button onClick={goMenu} className="bg-pizza text-white rounded-2xl p-4 flex flex-col gap-1 text-left shadow-sm active:scale-95 transition-transform">
          <span className="text-2xl">🍕</span>
          <span className="font-black text-base">Menú Rápido</span>
          <span className="text-white/70 text-xs">Pide sin registrarte</span>
        </button>
        <button onClick={goLoyalty} className="bg-ember text-white rounded-2xl p-4 flex flex-col gap-1 text-left shadow-sm active:scale-95 transition-transform">
          <span className="text-2xl">⭐</span>
          <span className="font-black text-base">Club VIP</span>
          <span className="text-white/70 text-xs">{role === 'guest' ? 'Promos opcionales' : '340 pts acumulados'}</span>
        </button>
      </div>

      {/* Mini menu preview - Direct order */}
      <div className="mt-6 px-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading font-bold text-carbon text-xl">Las Favoritas</h2>
          <button onClick={goMenu} className="text-pizza text-sm font-black">Ver todas →</button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {PIZZAS.slice(0,4).map(p => (
            <div key={p.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-corteza active:scale-95 transition-transform cursor-pointer" onClick={() => onOrderPizza(p)}>
              <div className="relative">
                <img src={p.photo} alt={p.name} className="w-full h-28 object-cover bg-masa-dk"/>
                <div className="absolute bottom-2 right-2 bg-pizza w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-xl shadow-md">+</div>
              </div>
              <div className="p-3">
                <p className="font-bold text-carbon text-sm leading-tight truncate">{p.name}</p>
                <p className="text-pizza font-black text-base mt-0.5">${p.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MENU VIEW
// ─────────────────────────────────────────────────────────────
function MenuView({ pizzas, filter, setFilter, onOrderPizza }: {
  pizzas: Pizza[]; filter: 'all'|'clasica'|'especial'
  setFilter: (f: 'all'|'clasica'|'especial') => void
  onOrderPizza: (p: Pizza) => void
}) {
  const shown = pizzas.filter(p => filter==='all' || p.category===filter)

  return (
    <div>
      <div className="mx-4 mt-4 bg-ember/10 border border-ember/25 rounded-2xl px-4 py-3 flex items-center gap-3">
        <span className="text-xl">🕒</span>
        <div>
          <p className="font-bold text-carbon text-sm">Horario de atención</p>
          <p className="text-ceniza text-xs">Lunes a Domingo · 3:00 PM – 10:00 PM</p>
        </div>
      </div>

      <div className="flex gap-2 px-4 mt-4 overflow-x-auto pb-1">
        {([['all','Todas 🍕'],['clasica','Clásicas'],['especial','Especiales']] as const).map(([v,l]) => (
          <button key={v} onClick={() => setFilter(v)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all active:scale-95 ${filter===v ? 'bg-pizza text-white shadow-sm' : 'bg-white border border-corteza text-ceniza'}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="px-4 mt-4 flex flex-col gap-5 pb-4">
        {shown.map(p => {
          return (
            <div key={p.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-corteza cursor-pointer active:scale-[0.98] transition-transform" onClick={() => onOrderPizza(p)}>
              <div className="relative">
                <img src={p.photo} alt={p.name} className="w-full h-40 object-cover bg-masa-dk"/>
                {p.tag && (
                  <span className="absolute top-3 left-3 bg-pizza text-white text-xs font-black px-3 py-1.5 rounded-full shadow-sm">{p.tag}</span>
                )}
                <div className="absolute bottom-3 right-3 bg-pizza px-4 py-2 rounded-xl text-white font-black shadow-md flex gap-2 items-center">
                  <span>Pedir</span>
                  <span className="bg-white/20 px-2 py-0.5 rounded-lg text-sm">${p.price}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-heading font-bold text-carbon text-lg leading-snug">{p.name}</h3>
                <p className="text-ceniza text-sm mt-1 leading-relaxed font-semibold">{p.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// LOYALTY VIEW
// ─────────────────────────────────────────────────────────────
function LoyaltyView({ role, onLogin }: { role: string; onLogin: () => void }) {
  if (role === 'guest') {
    return (
      <div className="px-4 py-10 flex flex-col items-center justify-center text-center gap-5 h-full pt-16">
        <div className="w-24 h-24 bg-pizza/10 rounded-full flex items-center justify-center text-5xl mb-2">🎁</div>
        <h2 className="font-heading font-black text-carbon text-3xl leading-tight">Únete al Club VIP <br/>(100% Opcional)</h2>
        <p className="text-ceniza text-sm font-semibold px-4">Regístrate para acumular puntos, acceder a descuentos exclusivos y obtener una pizza gratis cada 10 visitas.</p>
        <p className="text-carbon/50 text-xs font-bold px-4">No es necesario registrarse para hacer un pedido. Hazlo solo si deseas los beneficios.</p>
        <button onClick={onLogin} className="w-full max-w-xs bg-pizza text-white py-4 rounded-xl font-black text-base shadow-sm mt-4 active:scale-95 transition-transform">
          Crear cuenta VIP / Iniciar sesión
        </button>
      </div>
    )
  }

  const pts=340, next=500, visits=7
  return (
    <div className="px-4 py-5 flex flex-col gap-5">
      <div className="bg-pizza rounded-3xl p-6 text-white relative overflow-hidden shadow-md">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/5 rounded-full"/>
        <div className="absolute right-4 -bottom-14 w-52 h-52 bg-white/5 rounded-full"/>
        <p className="text-white/60 text-sm font-semibold uppercase tracking-wider">Puntos acumulados</p>
        <p className="font-heading font-black text-7xl mt-0.5 relative z-10 leading-none">{pts}</p>
        <p className="text-white/75 text-sm mt-1 font-bold">Ana García · Nivel VIP ⭐</p>
        <div className="mt-5 relative z-10">
          <div className="flex justify-between text-xs font-bold text-white mb-1.5">
            <span>Progreso hacia pizza gratis</span>
            <span>{pts}/{next} pts</span>
          </div>
          <div className="h-2.5 bg-black/20 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full" style={{width:`${(pts/next)*100}%`}}/>
          </div>
          <p className="text-white/80 text-xs mt-1.5 font-semibold">{next-pts} puntos más para tu próxima pizza gratis 🎉</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-corteza p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-carbon">Tarjeta de visitas</h3>
          <span className="text-ceniza text-sm font-bold">{visits}/10</span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({length:10}).map((_,i) => (
            <div key={i} className={`aspect-square rounded-xl flex items-center justify-center text-xl transition-all ${i < visits ? 'bg-pizza shadow-sm scale-105' : 'bg-masa-dk/50'}`}>
              {i < visits ? '🍕' : <span className="text-ceniza/40 text-xs">○</span>}
            </div>
          ))}
        </div>
        <p className="text-ceniza text-xs mt-3 text-center font-semibold">{10-visits} visitas más y tu próxima pizza es GRATIS</p>
      </div>

      <h2 className="font-heading font-bold text-carbon text-xl">Promociones para ti</h2>
      {[
        { title:'Combo Familiar 👨‍👩‍👧‍👦', desc:'2 pizzas grandes + refresco gratis los viernes y fines de semana.', bg:'bg-ember', badge:'15% OFF', valid:'Válido vie–dom' },
        { title:'Promo Estudiante 🎓', desc:'Pizza personal + botella de agua presentando credencial.', bg:'bg-[#2980B9]', badge:'$20 OFF', valid:'Todos los días' },
      ].map(p => (
        <div key={p.title} className="bg-white rounded-2xl border border-corteza overflow-hidden shadow-sm">
          <div className={`${p.bg} px-4 py-3.5 flex items-center justify-between`}>
            <div>
              <p className="text-white font-black text-base">{p.title}</p>
              <p className="text-white/70 text-xs mt-0.5 font-bold">{p.valid}</p>
            </div>
            <span className="bg-white/20 text-white text-sm font-black px-3 py-1 rounded-full">{p.badge}</span>
          </div>
          <div className="px-4 py-3">
            <p className="text-ceniza text-sm leading-relaxed font-semibold">{p.desc}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// STAFF BOARD
// ─────────────────────────────────────────────────────────────
function StaffBoard({ orders, tab, setTab, advance }: {
  orders: Order[]; tab: Order['status']
  setTab:(s:Order['status'])=>void; advance:(id:string)=>void
}) {
  const ct = { new:orders.filter(o=>o.status==='new').length, preparing:orders.filter(o=>o.status==='preparing').length, ready:orders.filter(o=>o.status==='ready').length }
  const shown = orders.filter(o=>o.status===tab)

  const TABS = [
    { k:'new' as const,       label:'Nuevos',    emoji:'🔔', active:'bg-ember text-white',      idle:'bg-ember/10 text-ember border border-ember/30' },
    { k:'preparing' as const, label:'Preparando',emoji:'👨‍🍳', active:'bg-blue-600 text-white',   idle:'bg-blue-50 text-blue-600 border border-blue-200' },
    { k:'ready' as const,     label:'Listos',    emoji:'✅', active:'bg-green-600 text-white',  idle:'bg-green-50 text-green-600 border border-green-200' },
  ]

  return (
    <div>
      <div className="bg-carbon px-4 py-5">
        <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-3">Cocina — Turno activo</p>
        <div className="flex gap-5">
          {[
            { val:ct.new,       color:'text-ember',       label:'Nuevos'    },
            { val:ct.preparing, color:'text-blue-400',    label:'En prep.'  },
            { val:ct.ready,     color:'text-green-400',   label:'Listos'    },
            { val:orders.length, color:'text-white/70',   label:'Total hoy' },
          ].map(s => (
            <div key={s.label}>
              <p className={`${s.color} font-heading font-black text-3xl leading-none`}>{s.val}</p>
              <p className="text-white/50 text-xs mt-1 font-bold">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2 px-4 mt-4">
        {TABS.map(t => (
          <button key={t.k} onClick={() => setTab(t.k)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 ${tab===t.k ? t.active : t.idle}`}>
            <span>{t.emoji}</span>
            <span>{t.label}</span>
            {ct[t.k] > 0 && <span className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center ${tab===t.k ? 'bg-white/25' : 'bg-current opacity-60'}`}>{ct[t.k]}</span>}
          </button>
        ))}
      </div>

      <div className="px-4 mt-4 flex flex-col gap-4 pb-6">
        {shown.length === 0 && (
          <div className="text-center py-14">
            <p className="text-4xl mb-3">😌</p>
            <p className="font-bold text-ceniza text-base">Sin pedidos aquí</p>
            <p className="text-ceniza text-sm">Disfruta el descanso</p>
          </div>
        )}
        {shown.map(o => (
          <div key={o.id} className="bg-white rounded-2xl border border-corteza overflow-hidden shadow-sm">
            <div className={`px-4 py-3 flex items-center justify-between ${o.status==='new' ? 'bg-ember/10' : o.status==='preparing' ? 'bg-blue-50' : 'bg-green-50'}`}>
              <div>
                <p className="font-heading font-black text-carbon text-lg">#{o.id}</p>
                <p className="text-ceniza text-xs font-black">{o.customer}</p>
              </div>
              <div className="text-right">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black ${o.type==='pickup' ? 'bg-ember/20 text-ember' : 'bg-carbon/10 text-carbon'}`}>
                  {o.type==='pickup' ? `🛍️ ${o.pickupTime}` : '🪑 Come aquí'}
                </span>
                <p className="text-ceniza text-xs mt-1 flex items-center gap-1 justify-end font-bold">
                  <Ic n="clock"/>{minsAgo(o.createdAt)}
                </p>
              </div>
            </div>
            <div className="px-4 py-3 border-b border-corteza">
              {o.items.map(it => (
                <p key={it.name} className="text-carbon text-sm font-semibold flex items-center gap-2 py-0.5">
                  <span className="text-pizza font-black text-base">×{it.qty}</span> {it.name}
                </p>
              ))}
            </div>
            <div className="px-4 py-3">
              {o.status === 'new' && (
                <button onClick={() => advance(o.id)} className="w-full bg-ember text-white py-3.5 rounded-xl font-black text-base active:scale-95 transition-transform">
                  👨‍🍳 Iniciar preparación
                </button>
              )}
              {o.status === 'preparing' && (
                <button onClick={() => advance(o.id)} className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-black text-base active:scale-95 transition-transform">
                  ✅ Marcar como listo
                </button>
              )}
              {o.status === 'ready' && (
                <div className="py-2 text-center text-green-600 font-black text-base">✅ Listo en mostrador</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// ADMIN PANEL
// ─────────────────────────────────────────────────────────────
function AdminPanel({ tab, pizzas, orders }: {
  tab: 'menu'|'promo'|'stats'; pizzas: Pizza[]; orders: Order[]
}) {
  const revenue = orders.reduce((s,o) => s+o.total, 0)
  const totalPizzas = orders.reduce((s,o) => s+o.items.reduce((ss,i) => ss+i.qty, 0), 0)

  return (
    <div>
      <div className="bg-pizza px-4 py-5">
        <p className="text-white/50 text-xs font-bold uppercase tracking-widest">Administración</p>
        <h2 className="font-heading font-black text-white text-2xl mt-0.5">Hola, Lucía 👋</h2>
      </div>

      <div className="px-4 py-5 pb-28 flex flex-col gap-4">
        {tab === 'menu' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-carbon text-xl">Menú actual</h3>
              <button className="bg-pizza text-white text-sm font-black px-4 py-2 rounded-xl active:scale-95 transition-transform">+ Agregar</button>
            </div>
            {pizzas.map(p => (
              <div key={p.id} className="bg-white rounded-2xl border border-corteza flex items-center gap-3 p-3 shadow-sm">
                <img src={p.photo} alt={p.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-masa-dk"/>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-carbon truncate">{p.name}</p>
                  <p className="text-ceniza text-xs capitalize font-bold">{p.category}</p>
                  <p className="text-pizza font-black text-lg">${p.price}</p>
                </div>
                <div className="flex flex-col items-end gap-2.5">
                  <div className="w-12 h-6 bg-green-500 rounded-full flex items-center justify-end pr-1 cursor-pointer">
                    <span className="w-4 h-4 bg-white rounded-full shadow"/>
                  </div>
                  <button className="flex items-center gap-1 text-ceniza text-xs font-bold">
                    <Ic n="edit"/> Editar
                  </button>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'promo' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-carbon text-xl">Promociones</h3>
              <button className="bg-pizza text-white text-sm font-black px-4 py-2 rounded-xl active:scale-95 transition-transform">+ Nueva</button>
            </div>
            {[
              { title:'Combo Familiar', seg:'Familias', disc:'15%', bg:'bg-ember', active:true },
              { title:'Promo Estudiante', seg:'Universitarios', disc:'$20 OFF', bg:'bg-[#2980B9]', active:true },
              { title:'Cliente VIP', seg:'Frecuentes', disc:'Pizza gratis', bg:'bg-[#7D3C98]', active:true },
            ].map(p => (
              <div key={p.title} className="bg-white rounded-2xl border border-corteza overflow-hidden shadow-sm">
                <div className={`${p.bg} px-4 py-3 flex items-center justify-between`}>
                  <p className="text-white font-black">{p.title}</p>
                  <span className="bg-white/20 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">{p.disc}</span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <p className="text-ceniza text-sm font-semibold">Segmento: <span className="text-carbon font-bold">{p.seg}</span></p>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${p.active ? 'text-green-600' : 'text-ceniza'}`}>{p.active ? 'Activa' : 'Pausa'}</span>
                    <div className={`w-12 h-6 rounded-full flex items-center cursor-pointer transition-all ${p.active ? 'bg-green-500 justify-end pr-1' : 'bg-corteza justify-start pl-1'}`}>
                      <span className="w-4 h-4 bg-white rounded-full shadow"/>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'stats' && (
          <>
            <h3 className="font-heading font-bold text-carbon text-xl">Resumen de hoy</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label:'Ingresos',    val:`$${revenue}`,       sub:'total del día',   bg:'bg-pizza',     tx:'text-white' },
                { label:'Pedidos',     val:String(orders.length), sub:'completados',   bg:'bg-ember',     tx:'text-white' },
                { label:'Pizzas',      val:String(totalPizzas), sub:'preparadas',      bg:'bg-carbon',    tx:'text-white' },
                { label:'Meta diaria', val:`${Math.round(totalPizzas/150*100)}%`,sub:'de 150 pizzas', bg:'bg-masa-dk', tx:'text-carbon' },
              ].map(s => (
                <div key={s.label} className={`${s.bg} rounded-2xl p-4`}>
                  <p className={`${s.tx} opacity-60 text-xs font-bold uppercase tracking-wider`}>{s.label}</p>
                  <p className={`${s.tx} font-heading font-black text-4xl mt-1 leading-none`}>{s.val}</p>
                  <p className={`${s.tx} opacity-60 text-xs mt-1 font-bold`}>{s.sub}</p>
                </div>
              ))}
            </div>

            <h3 className="font-bold text-carbon text-base mt-2">Pedidos recientes</h3>
            {orders.map(o => (
              <div key={o.id} className="bg-white rounded-2xl border border-corteza px-4 py-3 flex items-start justify-between gap-2 shadow-sm">
                <div className="min-w-0">
                  <p className="font-bold text-carbon text-sm">#{o.id} · {o.customer}</p>
                  <p className="text-ceniza text-xs truncate font-semibold">{o.items.map(i=>`${i.qty}× ${i.name}`).join(', ')}</p>
                  <p className="text-ceniza text-xs mt-0.5 font-bold">{o.type==='pickup' ? `Para llevar · ${o.pickupTime}` : 'Comer aquí'}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-pizza font-black">${o.total}</p>
                  <span className={`text-xs font-black ${o.status==='new' ? 'text-ember' : o.status==='preparing' ? 'text-blue-500' : 'text-green-600'}`}>
                    {o.status==='new' ? 'Nuevo' : o.status==='preparing' ? 'Prep.' : 'Listo'}
                  </span>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
