import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Heart, Briefcase, AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react'
import { mockCases, mockUsers } from '@/lib/mock-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { getScoreColor, getScoreLabel, formatDate } from '@/lib/utils'
import { useState } from 'react'
import type { CaseStatus } from '@/types'

const statusLabels: Record<CaseStatus, string> = {
  completed: 'Concluído', in_progress: 'Em progresso', draft: 'Rascunho', reviewed: 'Revisado'
}

export function AdminCaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const caseData = mockCases.find(c => c.id === id)
  const user = caseData ? mockUsers.find(u => u.id === caseData.user_id) : undefined
  const [note, setNote] = useState('')
  const [status, setStatus] = useState<CaseStatus>(caseData?.status ?? 'draft')
  const [saved, setSaved] = useState(false)

  if (!caseData) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Análise não encontrada.</p>
        <Link to="/admin/cases"><Button variant="outline" className="mt-4">Voltar</Button></Link>
      </div>
    )
  }

  const { score, score_breakdown, issues = [] } = caseData
  const scoreInfo = score !== undefined ? getScoreLabel(score) : null
  const scoreColor = score !== undefined ? getScoreColor(score) : '#94a3b8'

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link to="/admin/cases">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
        </Link>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-6 h-6 rounded-md flex items-center justify-center ${caseData.type === 'marriage' ? 'bg-pink-100' : 'bg-blue-100'}`}>
              {caseData.type === 'marriage' ? <Heart className="h-3 w-3 text-pink-600" /> : <Briefcase className="h-3 w-3 text-blue-600" />}
            </div>
            <span className="text-sm text-gray-500">{caseData.type === 'marriage' ? 'Green Card por Casamento' : 'Visto de Trabalho'}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{caseData.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-4">
          {/* Score */}
          {score !== undefined && scoreInfo && (
            <Card className={`border-2 ${scoreInfo.bg}`}>
              <CardContent className="p-5">
                <div className="flex items-center gap-5">
                  <div className="relative w-20 h-20 shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#e5e7eb" strokeWidth="14" />
                      <circle cx="50" cy="50" r="38" fill="none" stroke={scoreColor} strokeWidth="14"
                        strokeDasharray={`${2 * Math.PI * 38 * score / 100} ${2 * Math.PI * 38}`}
                        strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-black" style={{ color: scoreColor }}>{score}</span>
                    </div>
                  </div>
                  <div>
                    <p className={`text-xl font-bold ${scoreInfo.color}`}>Processo {scoreInfo.label}</p>
                    <p className="text-sm text-gray-500">{issues.length} inconsistência(s) encontrada(s)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Score breakdown */}
          {score_breakdown && (
            <Card>
              <CardHeader><CardTitle className="text-base">Detalhamento do score</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Consistência', key: 'consistency' as const },
                  { label: 'Completude', key: 'completeness' as const },
                  { label: 'Documentação', key: 'documentary' as const },
                  { label: 'Cronologia', key: 'chronological' as const },
                  { label: 'Evidências', key: 'evidence_quality' as const },
                  { label: 'Riscos', key: 'risk_signals' as const },
                ].map(({ label, key }) => {
                  const val = score_breakdown[key] as number
                  return (
                    <div key={key} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-28 shrink-0">{label}</span>
                      <Progress value={val} color={getScoreColor(val)} className="flex-1" />
                      <span className="text-sm font-semibold w-10 text-right" style={{ color: getScoreColor(val) }}>{val}</span>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          )}

          {/* Issues */}
          {issues.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Inconsistências ({issues.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {issues.map(issue => (
                  <div key={issue.id} className={`p-3 rounded-lg border text-sm ${
                    issue.severity === 'critical' ? 'bg-red-50 border-red-200 text-red-800' :
                    issue.severity === 'major' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                    'bg-gray-50 border-gray-200 text-gray-700'
                  }`}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{issue.title}</p>
                      <Badge variant={issue.severity === 'critical' ? 'destructive' : issue.severity === 'major' ? 'warning' : 'secondary'}>
                        {issue.severity}
                      </Badge>
                    </div>
                    <p className="text-xs mt-1 opacity-80">{issue.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {/* User info */}
          <Card>
            <CardHeader><CardTitle className="text-base">Usuário</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                  {user?.full_name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{user?.full_name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <p>Criado em: {formatDate(caseData.created_at)}</p>
                <p>Atualizado: {formatDate(caseData.updated_at)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Status change */}
          <Card>
            <CardHeader><CardTitle className="text-base">Status do processo</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Select value={status} onChange={e => setStatus(e.target.value as CaseStatus)}>
                {(Object.keys(statusLabels) as CaseStatus[]).map(s => (
                  <option key={s} value={s}>{statusLabels[s]}</option>
                ))}
              </Select>
              <Button size="sm" className="w-full" onClick={handleSave}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {saved ? 'Salvo!' : 'Atualizar status'}
              </Button>
            </CardContent>
          </Card>

          {/* Admin note */}
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><MessageSquare className="h-4 w-4" />Nota interna</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Adicionar observação interna sobre este processo..."
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={4}
              />
              <Button size="sm" variant="outline" className="w-full" onClick={handleSave} disabled={!note.trim()}>
                Salvar nota
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
