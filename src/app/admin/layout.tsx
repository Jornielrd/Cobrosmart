import { ReactNode } from 'react'
import Link from 'next/link'
import { signOut } from '@/app/actions/auth'
import { LayoutDashboard, Users, CreditCard, DollarSign, LogOut, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card/50 backdrop-blur-xl flex flex-col fixed inset-y-0 left-0 z-50">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/30">
              <span className="text-primary font-bold text-xl">C</span>
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight">CobroSmart</h2>
              <span className="text-xs text-muted-foreground">Admin Portal</span>
            </div>
          </div>

          <nav className="space-y-2">
            <NavItem href="/admin/dashboard" icon={<LayoutDashboard size={20} />} label="Dashboard" />
            <NavItem href="/admin/clients" icon={<Users size={20} />} label="Clientes" />
            <NavItem href="/admin/loans" icon={<CreditCard size={20} />} label="Préstamos" />
            <NavItem href="/admin/cash" icon={<DollarSign size={20} />} label="Pit Stop (Caja)" />
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
          <NavItem href="/admin/settings" icon={<Settings size={20} />} label="Configuración" />
          <form action={signOut}>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" type="submit">
              <LogOut size={20} className="mr-3" />
              Cerrar Sesión
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pl-64">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

function NavItem({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <Link 
      href={href} 
      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors group"
    >
      <span className="group-hover:text-primary transition-colors">{icon}</span>
      <span className="font-medium">{label}</span>
    </Link>
  )
}
