import { createContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Profile, UserRole } from '@/types/database'

interface AuthState {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
}

interface AuthContextType extends AuthState {
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>
  signInWithPin: (tenantId: string, pin: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  hasRole: (roles: UserRole | UserRole[]) => boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    loading: true,
  })

  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
      return null
    }
    return data as Profile
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      let profile: Profile | null = null
      if (session?.user) {
        profile = await fetchProfile(session.user.id)
      }
      setState({
        user: session?.user ?? null,
        session,
        profile,
        loading: false,
      })
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        let profile: Profile | null = null
        if (session?.user) {
          profile = await fetchProfile(session.user.id)
        }
        setState({
          user: session?.user ?? null,
          session,
          profile,
          loading: false,
        })
      }
    )

    return () => subscription.unsubscribe()
  }, [fetchProfile])

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }

  const signInWithPin = async (tenantId: string, pin: string) => {
    const { data: profiles, error: lookupError } = await supabase
      .from('profiles')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('role', 'cobrador')
      .eq('pin_hash', pin)

    if (lookupError || !profiles || profiles.length === 0) {
      return { error: 'PIN incorrecto o cobrador no encontrado' }
    }

    const cobradorId = profiles[0].id
    const generatedEmail = `c-${cobradorId}@cobrosmart.app`

    const { error } = await supabase.auth.signInWithPassword({
      email: generatedEmail,
      password: pin,
    })

    return { error: error?.message ?? null }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setState({ user: null, session: null, profile: null, loading: false })
  }

  const hasRole = (roles: UserRole | UserRole[]) => {
    if (!state.profile) return false
    const roleArray = Array.isArray(roles) ? roles : [roles]
    if (roleArray.includes('admin') && state.profile.role === 'super_admin') return true
    return roleArray.includes(state.profile.role)
  }

  return (
    <AuthContext.Provider
      value={{ ...state, signInWithEmail, signInWithPin, signOut, hasRole }}
    >
      {children}
    </AuthContext.Provider>
  )
}
