'use client'

import { useActionState } from 'react'
import { login, type LoginState } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Wallet, ArrowRight, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [state, action, isPending] = useActionState<LoginState, FormData>(login, null)

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md p-8 relative z-10">
        <div className="glass rounded-2xl p-8 shadow-2xl border border-white/5">
          <div className="flex justify-center mb-8">
            <div className="h-16 w-16 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/30">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
          </div>
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">CobroSmart RD</h1>
            <p className="text-muted-foreground">Telemetría de cobros en tiempo real</p>
          </div>

          <form action={action} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  placeholder="admin@cobrosmart.com" 
                  required 
                  className="bg-background/50 border-white/10 focus:border-primary/50 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Contraseña</Label>
                </div>
                <Input 
                  id="password" 
                  name="password" 
                  type="password" 
                  placeholder="••••••••" 
                  required 
                  className="bg-background/50 border-white/10 focus:border-primary/50 transition-colors"
                />
              </div>
            </div>

            {state?.error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm text-center">
                {state.error}
              </div>
            )}

            <Button type="submit" className="w-full h-12 text-lg font-medium group relative overflow-hidden" disabled={isPending}>
              <span className="relative z-10 flex items-center justify-center gap-2">
                {isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Iniciando...
                  </>
                ) : (
                  <>
                    Ingresar al Sistema
                    <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
              {/* Hover effect overlay */}
              <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300" />
            </Button>
          </form>
          
          <div className="mt-8 text-center text-sm text-muted-foreground">
            <p>© 2026 CobroSmart RD. Todos los derechos reservados.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
