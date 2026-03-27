export type CaseType = 'marriage' | 'work_visa'
export type CaseStatus = 'draft' | 'in_progress' | 'completed' | 'reviewed'
export type IssueType = 'inconsistency' | 'missing' | 'typo' | 'conflict' | 'weak_evidence'
export type IssueSeverity = 'critical' | 'major' | 'minor' | 'info'

export interface User {
  id: string
  email: string
  full_name: string
  role: 'user' | 'admin'
  created_at: string
  avatar_url?: string
}

export interface Profile {
  id: string
  user_id: string
  full_name: string
  phone?: string
  nationality?: string
  created_at: string
}

export interface Case {
  id: string
  user_id: string
  type: CaseType
  status: CaseStatus
  title: string
  created_at: string
  updated_at: string
  score?: number
  score_breakdown?: ScoreBreakdown
  issues?: ValidationIssue[]
  answers?: Record<string, unknown>
}

export interface ScoreBreakdown {
  overall: number
  consistency: number
  completeness: number
  documentary: number
  chronological: number
  evidence_quality: number
  risk_signals: number
  employment_stability?: number
  relationship_stability?: number
}

export interface ValidationIssue {
  id: string
  case_id: string
  type: IssueType
  severity: IssueSeverity
  field?: string
  title: string
  description: string
  suggestion?: string
  created_at: string
}

export interface Document {
  id: string
  case_id: string
  name: string
  url: string
  type: string
  size: number
  created_at: string
}

export interface AdminNote {
  id: string
  case_id: string
  admin_id: string
  note: string
  created_at: string
}

export interface ScoringRule {
  id: string
  category: string
  weight: number
  description: string
  enabled: boolean
}

export interface RequiredDocument {
  id: string
  case_type: CaseType
  name: string
  description: string
  required: boolean
  order: number
}
