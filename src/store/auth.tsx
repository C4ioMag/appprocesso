import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ error?: string }>
  register: (email: string, password: string, fullName: string) => Promise<{ error?: string }>
  logout: () => void
  resetPassword: (email: string) => Promise<{ error?: string }>
}

const AuthContext = createContext<AuthState | null>(null)

// Mock users for demo
const MOCK_ACCOUNTS: Record<string, User & { password: string }> = {
  'user@demo.com': {
    id: '1', email: 'user@demo.com', full_name: 'João Silva',
    role: 'user', created_at: '2024-01-15', password: 'demo123'
  },
  'admin@visacheck.com': {
    id: 'admin1', email: 'admin@visacheck.com', full_name: 'Admin VisaCheck',
    role: 'admin', created_at: '2024-01-01', password: 'admin123'
  },
  'maria@email.com': {
    id: '2', email: 'maria@email.com', full_name: 'Maria Santos',
    role: 'user', created_at: '2024-02-20', password: 'demo123'
  },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('vc_user')
    if (stored) {
      try {
        setUser(JSON.parse(stored) as User)
      } catch {
        localStorage.removeItem('vc_user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    const account = MOCK_ACCOUNTS[email.toLowerCase()]
    if (!account || account.password !== password) {
      return { error: 'Email ou senha inválidos.' }
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _pw, ...userData } = account
    setUser(userData)
    localStorage.setItem('vc_user', JSON.stringify(userData))
    return {}
  }

  const register = async (email: string, _password: string, fullName: string): Promise<{ error?: string }> => {
    if (MOCK_ACCOUNTS[email.toLowerCase()]) {
      return { error: 'Este email já está cadastrado.' }
    }
    const newUser: User = {
      id: Date.now().toString(),
      email,
      full_name: fullName,
      role: 'user',
      created_at: new Date().toISOString(),
    }
    setUser(newUser)
    localStorage.setItem('vc_user', JSON.stringify(newUser))
    return {}
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('vc_user')
  }

  const resetPassword = async (_email: string): Promise<{ error?: string }> => {
    // Mock: always succeed
    return {}
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
