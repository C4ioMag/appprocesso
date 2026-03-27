import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, CheckCircle2, XCircle, AlertTriangle, AlertCircle,
  TrendingUp, FileText, ChevronDown, ChevronUp, Heart, Briefcase, Info
} from 'lucide-react'
import { mockCases } from '@/lib/mock-data'
import type { Case, ValidationIssue } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { getScoreLabel, getScoreColor, getScoreFactors } from '@/lib/utils'
import { useState } from 'react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip
} from 'recharts'

export function CaseResultPage() {
  const { id } = useParams<{ id: string }>()
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null)

  // Try sessionStorage first (new case), then mock data
  let caseData: Case | undefined
  const stored = sessionStorage.getItem(`case_${id}`)
  if (stored) {
    caseData = JSON.parse(stored) as Case
  } else {
    caseData = mockCases.find(c => c.id === id)
    // Attach issues from mock
    if (caseData) {
      caseData = { ...caseData, issues: caseData.issues ?? [] }
    }
  }

  if (!caseData) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Análise não encontrada.</p>
        <Link to="/cases"><Button className="mt-4" variant="outline">Voltar</Button></Link>
      </div>
    )
  }

  const { score, score_breakdown, issues = [] } = caseData
  const scoreInfo = score !== undefined ? getScoreLabel(score) : null
  const scoreColor = score !== undefined ? getScoreColor(score) : '#94a3b8'
  const factors = score_breakdown ? getScoreFactors(score_breakdown) : { positive: [], negative: [] }

  const criticalIssues = issues.filter(i => i.severity === 'critical')
  const majorIssues = issues.filter(i => i.severity === 'major')
  const minorIssues = issues.filter(i => i.severity === 'minor')

  const radarData = score_breakdown ? [
    { subject: 'Consistência', value: score_breakdown.consistency },
    { subject: 'Completude', value: score_breakdown.completeness },
    { subject: 'Documentação', value: score_breakdown.documentary },
    { subject: 'Cronologia', value: score_breakdown.chronological },
    { subject: 'Evidências', value: score_breakdown.evidence_quality },
    { subject: 'Riscos', value: score_breakdown.risk_signals },
  ] : []

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/cases">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-6 h-6 rounded-md flex items-center justify-center ${caseData.type === 'marriage' ? 'bg-pink-100' : 'bg-blue-100'}`}>
              {caseData.type === 'marriage'
                ? <Heart className="h-3 w-3 text-pink-600" />
                : <Briefcase className="h-3 w-3 text-blue-600" />
              }
            </div>
            <span className="text-sm text-gray-500">{caseData.type === 'marriage' ? 'Green Card por Casamento' : 'Visto de Trabalho'}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{caseData.title}</h1>
        </div>
      </div>

      {/* Legal disclaimer */}
      <Alert variant="default" className="bg-blue-50 border-blue-200 text-blue-800">
        <Info className="h-4 w-4 shrink-0" />
        <div>
          <AlertTitle>Análise informativa</AlertTitle>
          <AlertDescription>Esta análise é baseada em critérios internos e não constitui consultoria jurídica. Não garante aprovação do processo. Consulte um advogado de imigração.</AlertDescription>
        </div>
      </Alert>

      {/* Score Hero */}
      {score !== undefined && scoreInfo && (
        <Card className={`border-2 ${scoreInfo.bg}`}>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* Score Ring */}
              <div className="relative w-32 h-32 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                  <circle
                    cx="50" cy="50" r="40" fill="none"
                    stroke={scoreColor} strokeWidth="12"
                    strokeDasharray={`${2 * Math.PI * 40 * score / 100} ${2 * Math.PI * 40}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black" style={{ color: scoreColor }}>{score}</span>
                  <span className="text-xs text-gray-500 font-medium">/ 100</span>
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
                  <TrendingUp className="h-5 w-5" style={{ color: scoreColor }} />
                  <span className={`text-xl font-bold ${scoreInfo.color}`}>Processo {scoreInfo.label}</span>
                </div>
                <p className="text-gray-600 text-sm">
                  Sua análise obteve uma pontuação de <strong>{score}/100</strong>.
                  {score >= 80 && ' Seu processo apresenta forte base de informações e documentação.'}
                  {score >= 60 && score < 80 && ' Seu processo está em boas condições, mas há pontos a melhorar.'}
                  {score >= 40 && score < 60 && ' Seu processo apresenta inconsistências que precisam ser corrigidas.'}
                  {score < 40 && ' Seu processo apresenta problemas críticos que necessitam atenção imediata.'}
                </p>
                <div className="flex gap-4 mt-3 justify-center md:justify-start">
                  <div className="text-center">
                    <p className="text-lg font-bold text-emerald-600">{factors.positive.length}</p>
                    <p className="text-xs text-gray-500">Pontos fortes</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-red-600">{issues.length}</p>
                    <p className="text-xs text-gray-500">Inconsistências</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-amber-600">{criticalIssues.length}</p>
                    <p className="text-xs text-gray-500">Críticas</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        {radarData.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-blue-600" />Score por categoria</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                  <Radar name="Score" dataKey="value" stroke={scoreColor} fill={scoreColor} fillOpacity={0.25} strokeWidth={2} />
                  <Tooltip formatter={(v) => [`${v}/100`, 'Score']} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Category Scores */}
        {score_breakdown && (
          <Card>
            <CardHeader><CardTitle>Pontuação por categoria</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Consistência', key: 'consistency' as const },
                { label: 'Completude', key: 'completeness' as const },
                { label: 'Documentação', key: 'documentary' as const },
                { label: 'Cronologia', key: 'chronological' as const },
                { label: 'Evidências', key: 'evidence_quality' as const },
                { label: 'Sinais de risco', key: 'risk_signals' as const },
              ].map(({ label, key }) => {
                const val = score_breakdown[key] as number
                return (
                  <div key={key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-semibold" style={{ color: getScoreColor(val) }}>{val}/100</span>
                    </div>
                    <Progress value={val} color={getScoreColor(val)} />
                  </div>
                )
              })}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Strengths and Weaknesses */}
      {(factors.positive.length > 0 || factors.negative.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-emerald-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-emerald-700 flex items-center gap-2 text-base">
                <CheckCircle2 className="h-5 w-5" /> Pontos fortes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {factors.positive.map(f => (
                <div key={f} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  {f}
                </div>
              ))}
              {factors.positive.length === 0 && <p className="text-sm text-gray-500">Nenhum ponto forte identificado.</p>}
            </CardContent>
          </Card>

          <Card className="border-red-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-red-700 flex items-center gap-2 text-base">
                <XCircle className="h-5 w-5" /> Pontos fracos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {factors.negative.map(f => (
                <div key={f} className="flex items-center gap-2 text-sm text-gray-700">
                  <XCircle className="h-4 w-4 text-red-400 shrink-0" />
                  {f}
                </div>
              ))}
              {factors.negative.length === 0 && <p className="text-sm text-gray-500">Nenhum ponto fraco crítico.</p>}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Issues */}
      {issues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Inconsistências e alertas
              <Badge variant="warning">{issues.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {criticalIssues.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-2 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> Críticos ({criticalIssues.length})
                </p>
                {criticalIssues.map(i => <IssueCard key={i.id} issue={i} expanded={expandedIssue === i.id} onToggle={() => setExpandedIssue(expandedIssue === i.id ? null : i.id)} />)}
              </div>
            )}
            {majorIssues.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">Importantes ({majorIssues.length})</p>
                {majorIssues.map(i => <IssueCard key={i.id} issue={i} expanded={expandedIssue === i.id} onToggle={() => setExpandedIssue(expandedIssue === i.id ? null : i.id)} />)}
              </div>
            )}
            {minorIssues.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Menores ({minorIssues.length})</p>
                {minorIssues.map(i => <IssueCard key={i.id} issue={i} expanded={expandedIssue === i.id} onToggle={() => setExpandedIssue(expandedIssue === i.id ? null : i.id)} />)}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Next Steps */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900 flex items-center gap-2">
            <FileText className="h-5 w-5" /> Próximos passos recomendados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3">
            {getNextSteps(caseData.type, score ?? 0).map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-blue-800">
                <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}

function IssueCard({ issue, expanded, onToggle }: { issue: ValidationIssue; expanded: boolean; onToggle: () => void }) {
  const severityConfig = {
    critical: { color: 'text-red-700 bg-red-50 border-red-200', badge: 'destructive' as const, icon: <AlertCircle className="h-4 w-4 text-red-600" /> },
    major: { color: 'text-amber-700 bg-amber-50 border-amber-200', badge: 'warning' as const, icon: <AlertTriangle className="h-4 w-4 text-amber-600" /> },
    minor: { color: 'text-gray-700 bg-gray-50 border-gray-200', badge: 'secondary' as const, icon: <Info className="h-4 w-4 text-gray-500" /> },
    info: { color: 'text-blue-700 bg-blue-50 border-blue-200', badge: 'default' as const, icon: <Info className="h-4 w-4 text-blue-600" /> },
  }
  const cfg = severityConfig[issue.severity] ?? severityConfig.info

  return (
    <div className={`rounded-lg border p-4 ${cfg.color}`}>
      <button className="w-full flex items-start justify-between gap-3 text-left" onClick={onToggle}>
        <div className="flex items-start gap-3 flex-1">
          {cfg.icon}
          <div>
            <p className="font-semibold text-sm">{issue.title}</p>
            {!expanded && <p className="text-xs opacity-75 mt-0.5 line-clamp-1">{issue.description}</p>}
          </div>
        </div>
        {expanded ? <ChevronUp className="h-4 w-4 shrink-0 opacity-60" /> : <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />}
      </button>
      {expanded && (
        <div className="mt-3 ml-7 space-y-2">
          <p className="text-sm">{issue.description}</p>
          {issue.suggestion && (
            <div className="bg-white/60 rounded p-2.5">
              <p className="text-xs font-semibold mb-1">Sugestão:</p>
              <p className="text-xs">{issue.suggestion}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function getNextSteps(type: string, score: number): string[] {
  const common = [
    'Consulte um advogado de imigração especializado para avaliação profissional do caso.',
    'Reúna e organize todos os documentos necessários de forma cronológica.',
    'Verifique todas as inconsistências apontadas e corrija antes de submeter.',
  ]
  if (type === 'marriage') {
    return [
      ...common,
      'Prepare evidências sólidas do relacionamento (fotos, comunicações, viagens, contas conjuntas).',
      score < 60 ? 'Fortaleça a documentação do relacionamento antes de prosseguir com a petição.' : 'Prossiga com o formulário I-130 (Petição para familiar estrangeiro).',
      'Prepare-se para a entrevista consular com documentos organizados.',
    ]
  }
  return [
    ...common,
    'Confirme com a empresa patrocinadora todos os detalhes da posição e salário.',
    score < 60 ? 'Considere fortalecer seu perfil com certificações adicionais.' : 'Prossiga com o preenchimento do formulário LCA e petição H-1B.',
    'Verifique o prazo do lottery H-1B ou explore vistos alternativos.',
  ]
}
