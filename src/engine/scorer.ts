import type { ScoreBreakdown, CaseType } from '@/types'
import type { ValidationIssue } from '@/types'

interface ScoringInput {
  answers: Record<string, unknown>
  issues: Omit<ValidationIssue, 'id' | 'case_id' | 'created_at'>[]
  caseType: CaseType
  documentsUploaded: string[]
}

type CategoryKey = keyof ScoreBreakdown

const REQUIRED_MARRIAGE_FIELDS = [
  'full_name', 'birth_date', 'nationality', 'passport_number',
  'marriage_date', 'spouse_name', 'spouse_nationality',
  'relationship_start', 'cohabitation_start',
  'us_entry_date', 'current_visa_status',
]

const REQUIRED_WORK_FIELDS = [
  'full_name', 'birth_date', 'nationality', 'passport_number',
  'job_title', 'employer', 'salary', 'employment_start',
  'years_experience', 'highest_degree', 'us_entry_date',
]

const MARRIAGE_DOCS = ['certidao_casamento', 'passaporte', 'fotos_casal', 'comprovante_residencia']
const WORK_DOCS = ['carta_oferta', 'diploma', 'curriculo', 'comprovante_experiencia']

function countFilled(answers: Record<string, unknown>, fields: string[]): number {
  return fields.filter(f => {
    const v = answers[f]
    return v !== undefined && v !== null && v !== ''
  }).length
}

function penaltyForIssues(issues: ScoringInput['issues']): number {
  let penalty = 0
  for (const issue of issues) {
    if (issue.severity === 'critical') penalty += 15
    else if (issue.severity === 'major') penalty += 8
    else if (issue.severity === 'minor') penalty += 3
    else penalty += 1
  }
  return Math.min(penalty, 60)
}

export function calculateScore(input: ScoringInput): ScoreBreakdown {
  const { answers, issues, caseType, documentsUploaded } = input

  const requiredFields = caseType === 'marriage' ? REQUIRED_MARRIAGE_FIELDS : REQUIRED_WORK_FIELDS
  const requiredDocs = caseType === 'marriage' ? MARRIAGE_DOCS : WORK_DOCS

  // ── Completeness ───────────────────────────────────────────────
  const filled = countFilled(answers, requiredFields)
  const completeness = Math.round((filled / requiredFields.length) * 100)

  // ── Documentary ────────────────────────────────────────────────
  const docsPresent = requiredDocs.filter(d => documentsUploaded.includes(d)).length
  const documentary = Math.round((docsPresent / requiredDocs.length) * 100)

  // ── Consistency (penalize for inconsistencies/conflicts) ────────
  const consistencyIssues = issues.filter(i => i.type === 'inconsistency' || i.type === 'conflict')
  const consistency = Math.max(0, 100 - penaltyForIssues(consistencyIssues))

  // ── Chronological ──────────────────────────────────────────────
  const chronoIssues = issues.filter(i =>
    ['marriage_date', 'relationship_start', 'cohabitation_start', 'us_entry_date', 'employment_start']
      .includes(i.field ?? '')
  )
  const chronological = Math.max(0, 100 - penaltyForIssues(chronoIssues))

  // ── Evidence Quality ───────────────────────────────────────────
  const weakEvidenceIssues = issues.filter(i => i.type === 'weak_evidence' || i.type === 'missing')
  const evidence_quality = Math.max(0, 100 - penaltyForIssues(weakEvidenceIssues) - (documentary < 50 ? 20 : 0))

  // ── Risk Signals ───────────────────────────────────────────────
  const criticalCount = issues.filter(i => i.severity === 'critical').length
  const risk_signals = Math.max(0, 100 - criticalCount * 20)

  // ── Specific category ──────────────────────────────────────────
  const specificScore = Math.round((consistency + documentary + chronological) / 3)

  // ── Weighted Overall ───────────────────────────────────────────
  const overall = Math.round(
    completeness * 0.20 +
    documentary * 0.20 +
    consistency * 0.20 +
    chronological * 0.15 +
    evidence_quality * 0.15 +
    risk_signals * 0.10
  )

  const result: ScoreBreakdown = {
    overall: Math.min(100, overall),
    consistency,
    completeness,
    documentary,
    chronological,
    evidence_quality,
    risk_signals,
  }

  if (caseType === 'marriage') {
    result.relationship_stability = specificScore
  } else {
    result.employment_stability = specificScore
  }

  return result
}

export function getScoreFactors(breakdown: ScoreBreakdown): {
  positive: string[]
  negative: string[]
} {
  const positive: string[] = []
  const negative: string[] = []

  const checks: [CategoryKey, string, string][] = [
    ['completeness', 'Formulário bem preenchido', 'Formulário incompleto'],
    ['documentary', 'Documentação robusta', 'Documentação insuficiente'],
    ['consistency', 'Informações consistentes', 'Inconsistências detectadas'],
    ['chronological', 'Linha do tempo coerente', 'Datas inconsistentes'],
    ['evidence_quality', 'Evidências de qualidade', 'Evidências fracas'],
    ['risk_signals', 'Sem sinais de risco críticos', 'Sinais de risco identificados'],
  ]

  for (const [key, pos, neg] of checks) {
    const val = breakdown[key] as number
    if (val >= 70) positive.push(pos)
    else if (val < 50) negative.push(neg)
  }

  return { positive, negative }
}
