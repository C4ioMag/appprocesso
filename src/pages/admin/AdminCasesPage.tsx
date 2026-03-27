import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Heart, Briefcase, ArrowRight, Filter } from 'lucide-react'
import { mockCases, mockUsers } from '@/lib/mock-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { getScoreLabel, getScoreColor, formatDate } from '@/lib/utils'
import type { CaseType, CaseStatus } from '@/types'

const statusVariants: Record<CaseStatus, 'success' | 'warning' | 'secondary' | 'outline'> = {
  completed: 'success',
  in_progress: 'warning',
  draft: 'secondary',
  reviewed: 'outline',
}
const statusLabels: Record<CaseStatus, string> = {
  completed: 'Concluído', in_progress: 'Em progresso', draft: 'Rascunho', reviewed: 'Revisado'
}

export function AdminCasesPage() {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | CaseType>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | CaseStatus>('all')

  const cases = mockCases.filter(c => {
    const user = mockUsers.find(u => u.id === c.user_id)
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      user?.full_name.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'all' || c.type === filterType
    const matchStatus = filterStatus === 'all' || c.status === filterStatus
    return matchSearch && matchType && matchStatus
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Análises</h1>
        <p className="text-gray-500 mt-1">{mockCases.length} análise(s) no sistema</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder="Buscar análise ou usuário..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant={filterType === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilterType('all')}><Filter className="h-3 w-3" />Todos</Button>
          <Button variant={filterType === 'marriage' ? 'default' : 'outline'} size="sm" onClick={() => setFilterType('marriage')}><Heart className="h-3 w-3" />Casamento</Button>
          <Button variant={filterType === 'work_visa' ? 'default' : 'outline'} size="sm" onClick={() => setFilterType('work_visa')}><Briefcase className="h-3 w-3" />Trabalho</Button>
          <Button variant={filterStatus === 'completed' ? 'default' : 'outline'} size="sm" onClick={() => setFilterStatus(filterStatus === 'completed' ? 'all' : 'completed')}>Concluídos</Button>
          <Button variant={filterStatus === 'in_progress' ? 'default' : 'outline'} size="sm" onClick={() => setFilterStatus(filterStatus === 'in_progress' ? 'all' : 'in_progress')}>Em progresso</Button>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Lista de análises</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {cases.map(c => {
              const user = mockUsers.find(u => u.id === c.user_id)
              const score = c.score
              const scoreInfo = score !== undefined ? getScoreLabel(score) : null
              return (
                <div key={c.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.type === 'marriage' ? 'bg-pink-100' : 'bg-blue-100'}`}>
                    {c.type === 'marriage' ? <Heart className="h-5 w-5 text-pink-600" /> : <Briefcase className="h-5 w-5 text-blue-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{c.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-gray-500">{user?.full_name ?? '—'}</p>
                      <span className="text-gray-300">·</span>
                      <p className="text-xs text-gray-500">{formatDate(c.updated_at)}</p>
                    </div>
                    {score !== undefined && (
                      <div className="flex items-center gap-2 mt-1.5">
                        <Progress value={score} color={getScoreColor(score)} className="w-24" />
                        <span className="text-xs font-medium" style={{ color: getScoreColor(score) }}>{score}/100</span>
                        {scoreInfo && <span className={`text-xs font-semibold ${scoreInfo.color}`}>{scoreInfo.label}</span>}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant={statusVariants[c.status]}>{statusLabels[c.status]}</Badge>
                    <Link to={`/admin/cases/${c.id}`}>
                      <Button variant="ghost" size="icon"><ArrowRight className="h-4 w-4" /></Button>
                    </Link>
                  </div>
                </div>
              )
            })}
            {cases.length === 0 && (
              <div className="p-8 text-center text-gray-500 text-sm">Nenhuma análise encontrada.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
