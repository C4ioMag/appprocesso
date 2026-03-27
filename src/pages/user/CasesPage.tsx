import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle, Heart, Briefcase, Clock, ArrowRight, Search, Filter } from 'lucide-react'
import { mockCases } from '@/lib/mock-data'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { getScoreLabel, getScoreColor, formatDate } from '@/lib/utils'

const statusLabels: Record<string, { label: string; variant: 'success' | 'warning' | 'secondary' | 'outline' }> = {
  completed: { label: 'Concluído', variant: 'success' },
  in_progress: { label: 'Em progresso', variant: 'warning' },
  draft: { label: 'Rascunho', variant: 'secondary' },
  reviewed: { label: 'Revisado', variant: 'outline' },
}

export function CasesPage() {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'marriage' | 'work_visa'>('all')

  const cases = mockCases.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'all' || c.type === filterType
    return matchSearch && matchType
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Minhas Análises</h1>
          <p className="text-gray-500 mt-1">{mockCases.length} análise(s) no total</p>
        </div>
        <Link to="/new-case">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Nova Análise
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar análise..."
            className="pl-10"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={filterType === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('all')}
          >
            <Filter className="h-3 w-3" />
            Todos
          </Button>
          <Button
            variant={filterType === 'marriage' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('marriage')}
          >
            <Heart className="h-3 w-3" />
            Casamento
          </Button>
          <Button
            variant={filterType === 'work_visa' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('work_visa')}
          >
            <Briefcase className="h-3 w-3" />
            Trabalho
          </Button>
        </div>
      </div>

      {/* Case List */}
      {cases.length === 0 ? (
        <Card className="border-dashed border-2 border-gray-200">
          <CardContent className="py-16 text-center">
            <p className="text-gray-500">Nenhuma análise encontrada.</p>
            <Link to="/new-case">
              <Button className="mt-4" variant="outline">
                <PlusCircle className="h-4 w-4" />
                Criar primeira análise
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {cases.map(c => {
            const score = c.score
            const scoreInfo = score !== undefined ? getScoreLabel(score) : null
            const status = statusLabels[c.status]
            return (
              <Link key={c.id} to={`/cases/${c.id}`}>
                <Card className="hover:shadow-md transition-all cursor-pointer group">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${c.type === 'marriage' ? 'bg-pink-100' : 'bg-blue-100'}`}>
                        {c.type === 'marriage'
                          ? <Heart className="h-6 w-6 text-pink-600" />
                          : <Briefcase className="h-6 w-6 text-blue-600" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-gray-900">{c.title}</p>
                          {status && <Badge variant={status.variant}>{status.label}</Badge>}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Atualizado em {formatDate(c.updated_at)}
                          </p>
                          {c.issues && c.issues.length > 0 && (
                            <p className="text-xs text-amber-600 font-medium">
                              {c.issues.length} pendência(s)
                            </p>
                          )}
                        </div>
                        {score !== undefined && (
                          <div className="mt-2 flex items-center gap-3">
                            <Progress value={score} color={getScoreColor(score)} className="flex-1 max-w-32" />
                            <span className="text-xs font-medium text-gray-600">{score}/100</span>
                            {scoreInfo && <span className={`text-xs font-semibold ${scoreInfo.color}`}>{scoreInfo.label}</span>}
                          </div>
                        )}
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400 shrink-0 group-hover:text-blue-500 transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
