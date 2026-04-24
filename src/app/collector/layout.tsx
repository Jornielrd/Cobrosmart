import { ReactNode } from 'react'
import { Wallet, LogOut, Activity } from 'lucide-react'
import { signOut } from '@/app/actions/auth'

export default function CollectorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground pb-20">
      {/* Mobile Top App Bar */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-white/5 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/30">
            <span className="text-primary font-bold text-sm">C</span>
          </div>
          <span className="font-semibold tracking-tight">CobroSmart</span>
        </div>
        
        <form action={signOut}>
          <button type="submit" className="p-2 text-muted-foreground hover:text-destructive transition-colors">
            <LogOut size={20} />
          </button>
        </form>
      </header>

      {/* Main Content Area (Mobile constrained) */}
      <main className="flex-1 w-full max-w-md mx-auto p-4">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-card/80 backdrop-blur-xl border-t border-white/5 flex items-center justify-around px-6 z-50">
        <div className="flex flex-col items-center gap-1 text-primary">
          <Activity size={24} />
          <span className="text-[10px] font-medium">Ruta Hoy</span>
        </div>
        
        <div className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
          <Wallet size={24} />
          <span className="text-[10px] font-medium">Caja</span>
        </div>
      </div>
    </div>
  )
}
