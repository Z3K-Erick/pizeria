import { render, screen, fireEvent } from '@testing-library/react'
import App from '../App'

describe('App - Renderizado y navegación básica', () => {
  it('renderiza la app sin errores', () => {
    render(<App />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toBeInTheDocument()
    expect(heading.textContent).toContain('¿Qué pizza artesanal')
  })

  it('muestra el selector de roles en el header', () => {
    render(<App />)
    const roleButton = screen.getByRole('button', { name: /Cliente · Domicilio/i })
    expect(roleButton).toBeInTheDocument()
  })

  it('abre el sheet de selección de roles al hacer clic', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Cliente · Domicilio/i }))
    expect(screen.getByText(/Cambiar Rol Activo/i)).toBeInTheDocument()
  })

  it('cambia de rol al seleccionar una opción', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Cliente · Domicilio/i }))
    fireEvent.click(screen.getByRole('button', { name: /Vendedor Autenticado/i }))
    expect(screen.getByText(/Vendedor Autenticado/i)).toBeInTheDocument()
  })

  it('muestra la bandeja de notificaciones', () => {
    render(<App />)
    fireEvent.click(screen.getByTitle('Notificaciones Push y SMS'))
    expect(screen.getByText(/Notificaciones Push \/ SMS/i)).toBeInTheDocument()
  })

  it('muestra el menú de navegación inferior del cliente', () => {
    render(<App />)
    const navButtons = screen.getAllByRole('button', { name: /^(Inicio|Menú|Rastreo ETA|Soporte|Club VIP)$/i })
    expect(navButtons.length).toBeGreaterThanOrEqual(5)
  })

  it('el botón Menú del bottom nav es clickeable', () => {
    render(<App />)
    const menuButtons = screen.getAllByRole('button', { name: /^Menú$/i })
    expect(menuButtons.length).toBeGreaterThan(0)
    expect(() => fireEvent.click(menuButtons[0])).not.toThrow()
  })

  it('el botón Soporte del bottom nav es clickeable', () => {
    render(<App />)
    const supportButtons = screen.getAllByRole('button', { name: /^Soporte$/i })
    expect(supportButtons.length).toBeGreaterThan(0)
    expect(() => fireEvent.click(supportButtons[0])).not.toThrow()
  })

  it('abre el modal de acceso de personal', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Cliente · Domicilio/i }))
    fireEvent.click(screen.getByText(/Acceso con PIN Interno/i))
    expect(screen.getByText(/Acceso de Personal/i)).toBeInTheDocument()
  })

  it('autentica como vendedor con PIN 1111', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Cliente · Domicilio/i }))
    fireEvent.click(screen.getByText(/Acceso con PIN Interno/i))
    const pinInput = screen.getByPlaceholderText(/PIN/i)
    fireEvent.change(pinInput, { target: { value: '1111' } })
    fireEvent.click(screen.getByRole('button', { name: /Autenticar Perfil/i }))
    expect(screen.getByText(/Vendedor Autenticado/i)).toBeInTheDocument()
  })
})