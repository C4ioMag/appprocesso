import { useState } from 'react'
import { Search, Users, Mail, Calendar, FileText } from 'lucide-react'
import { mockUsers, mockCases } from '@/lib/mock-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

export function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const users = mockUsers.filter(u =>
    u.role === 'user' &&
    (u.full_name.toLowerCase().includes(search.toLowerCase()) ||
     u.email.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Usuários</h1>
        <p className="text-gray-500 mt-1">{mockUsers.filter(u => u.role === 'user').length} usuário(s) cadastrado(s)</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input placeholder="Buscar usuário..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-5 w-5 text-blue-600" />Lista de usuários</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {users.map(u => {
              const userCases = mockCases.filter(c => c.user_id === u.id)
              const completedCases = userCases.filter(c => c.score !== undefined)
              const avgScore = completedCases.length
                ? Math.round(completedCases.reduce((acc, c) => acc + (c.score ?? 0), 0) / completedCases.length)
                : null

              return (
                <div key={u.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {u.full_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{u.full_name}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{u.email}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(u.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm shrink-0">
                    <div className="text-center hidden sm:block">
                      <p className="font-semibold text-gray-900 flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-gray-400" />
                        {userCases.length}
                      </p>
                      <p className="text-xs text-gray-500">análises</p>
                    </div>
                    {avgScore !== null && (
                      <div className="text-center hidden sm:block">
                        <p className="font-semibold text-blue-600">{avgScore}</p>
                        <p className="text-xs text-gray-500">score médio</p>
                      </div>
                    )}
                    <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
                      {u.role === 'admin' ? 'Admin' : 'Usuário'}
                    </Badge>
                  </div>
                </div>
              )
            })}
            {users.length === 0 && (
              <div className="p-8 text-center text-gray-500 text-sm">Nenhum usuário encontrado.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
