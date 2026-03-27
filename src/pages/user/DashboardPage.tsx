import { Link } from 'react-router-dom'
import { PlusCircle, FileText, TrendingUp, AlertTriangle, Clock, CheckCircle2, ArrowRight, Heart, Briefcase } from 'lucide-react'
import { useAuth } from '@/store/auth'
import { mockCases } from '@/lib/mock-data'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { getScoreLabel, getScoreColor, formatDate } from '@/lib/utils'

const statusLabels: Record<string, { label: string; variant: 'success' | 'warning' | 'secondary' | 'outline' }> = {
  completed: { label: 'Concluído', variant: 'success' },
  in_progress: { label: 'Em progresso', variant: 'warning' },
  draft: { label: 'Rascunho', variant: 'secondary' },
  reviewed: { label: 'Revisado', variant: 'outline' },
}

export function DashboardPage() {
  const { user } = useAuth()
  const cases = mockCases.filter(c => c.user_id === '1') // demo user

  const completedCases = cases.filter(c => c.status === 'completed')
  const avgScore = completedCases.length
    ? Math.round(completedCases.reduce((acc, c) => acc + (c.score ?? 0), 0) / completedCases.length)
    : null

  const totalIssues = cases.reduce((acc, c) => acc + (c.issues?.length ?? 0), 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Olá, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 mt-1">Acompanhe suas análises imigratórias</p>
        </div>
        <Link to="/new-case">
          <Button size="lg" className="shadow-lg shadow-blue-200">
            <PlusCircle className="h-5 w-5" />
            Nova Análise
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<FileText className="h-5 w-5 text-blue-600" />}
          bg="bg-blue-50"
          label="Análises Criadas"
          value={cases.length.toString()}
        />
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          bg="bg-emerald-50"
          label="Concluídas"
          value={completedCases.length.toString()}
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5 text-purple-600" />}
          bg="bg-purple-50"
          label="Score Médio"
          value={avgScore !== null ? `${avgScore}/100` : '—'}
        />
        <StatCard
          icon={<AlertTriangle className="h-5 w-5 text-amber-600" />}
          bg="bg-amber-50"
          label="Pendências"
          value={totalIssues.toString()}
        />
      </div>

      {/* Quick Start */}
      {cases.length === 0 && (
        <Card className="border-dashed border-2 border-blue-200 bg-blue-50/50">
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Comece sua primeira análise</h3>
            <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
              Avalie a força do seu processo imigratório e descubra pontos de melhoria antes de submeter.
            </p>
            <Link to="/new-case">
              <Button size="lg">
                <PlusCircle className="h-4 w-4" />
                Criar Análise
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Case Types Promo */}
      {cases.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CaseTypeCard
            icon={<Heart className="h-6 w-6" />}
            title="Green Card por Casamento"
            description="Analise seu processo de visto baseado em casamento com cidadão ou residente americano."
            color="from-pink-500 to-rose-600"
            to="/new-case?type=marriage"
          />
          <CaseTypeCard
            icon={<Briefcase className="h-6 w-6" />}
            title="Visto de Trabalho"
            description="Verifique a força da sua candidatura para H-1B, L-1, O-1 e outros vistos de trabalho."
            color="from-blue-500 to-indigo-600"
            to="/new-case?type=work_visa"
          />
        </div>
      )}

      {/* My Cases */}
      {cases.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Minhas Análises</h2>
            <Link to="/cases" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Ver todas <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {cases.slice(0, 3).map(c => {
              const score = c.score
              const scoreInfo = score !== undefined ? getScoreLabel(score) : null
              const status = statusLabels[c.status]
              return (
                <Link key={c.id} to={`/cases/${c.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.type === 'marriage' ? 'bg-pink-100' : 'bg-blue-100'}`}>
                            {c.type === 'marriage'
                              ? <Heart className="h-5 w-5 text-pink-600" />
                              : <Briefcase className="h-5 w-5 text-blue-600" />
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 truncate">{c.title}</p>
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                              <Clock className="h-3 w-3" />
                              {formatDate(c.updated_at)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 shrink-0 ml-4">
                          {score !== undefined && (
                            <div className="text-right">
                              <p className="text-2xl font-bold" style={{ color: getScoreColor(score) }}>{score}</p>
                              {scoreInfo && <p className={`text-xs font-medium ${scoreInfo.color}`}>{scoreInfo.label}</p>}
                            </div>
                          )}
                          {score !== undefined && (
                            <div className="w-20">
                              <Progress value={score} color={getScoreColor(score)} />
                            </div>
                          )}
                          {status && <Badge variant={status.variant}>{status.label}</Badge>}
                          <ArrowRight className="h-4 w-4 text-gray-400" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, bg, label, value }: { icon: React.ReactNode; bg: string; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center shrink-0`}>
            {icon}
          </div>
          <div>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function CaseTypeCard({ icon, title, description, color, to }: {
  icon: React.ReactNode; title: string; description: string; color: string; to: string
}) {
  return (
    <Link to={to}>
      <Card className="hover:shadow-lg transition-all overflow-hidden group">
        <CardContent className="p-0">
          <div className={`bg-gradient-to-br ${color} p-6 text-white`}>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">{icon}</div>
            <h3 className="text-lg font-bold mb-2">{title}</h3>
            <p className="text-sm text-white/80">{description}</p>
          </div>
          <div className="p-4 flex items-center justify-between bg-white">
            <span className="text-sm font-medium text-gray-700">Iniciar análise</span>
            <ArrowRight className="h-4 w-4 text-gray-500 group-hover:translate-x-1 transition-transform" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
