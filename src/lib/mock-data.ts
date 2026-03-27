import type { Case, User, ValidationIssue, ScoringRule, RequiredDocument } from '@/types'

export const mockUsers: User[] = [
  { id: '1', email: 'joao@email.com', full_name: 'João Silva', role: 'user', created_at: '2024-01-15' },
  { id: '2', email: 'maria@email.com', full_name: 'Maria Santos', role: 'user', created_at: '2024-02-20' },
  { id: '3', email: 'carlos@email.com', full_name: 'Carlos Oliveira', role: 'user', created_at: '2024-03-10' },
  { id: '4', email: 'ana@email.com', full_name: 'Ana Costa', role: 'user', created_at: '2024-03-25' },
  { id: 'admin1', email: 'admin@visacheck.com', full_name: 'Admin User', role: 'admin', created_at: '2024-01-01' },
]

export const mockIssues: ValidationIssue[] = [
  {
    id: 'i1', case_id: 'c1', type: 'inconsistency', severity: 'critical',
    field: 'marriage_date', title: 'Data de casamento inconsistente',
    description: 'Você informou que está casado há 2 anos, mas a data de casamento indica apenas 8 meses.',
    suggestion: 'Verifique a data exata do casamento e corrija as informações.',
    created_at: '2024-03-01'
  },
  {
    id: 'i2', case_id: 'c1', type: 'missing', severity: 'major',
    field: 'joint_tax_returns', title: 'Declaração de IR conjunta ausente',
    description: 'Não foram enviados comprovantes de declaração de imposto de renda conjunta.',
    suggestion: 'Inclua cópias das declarações de IR dos últimos 2 anos.',
    created_at: '2024-03-01'
  },
  {
    id: 'i3', case_id: 'c1', type: 'typo', severity: 'minor',
    field: 'spouse_name', title: 'Nome do cônjuge divergente',
    description: 'O nome do cônjuge está escrito de forma diferente em duas seções do formulário.',
    suggestion: 'Padronize o nome completo do cônjuge em todos os campos.',
    created_at: '2024-03-01'
  },
  {
    id: 'i4', case_id: 'c2', type: 'weak_evidence', severity: 'major',
    field: 'employment_history', title: 'Evidência de vínculo empregatício fraca',
    description: 'Os documentos enviados não comprovam adequadamente a experiência profissional declarada.',
    suggestion: 'Inclua cartas de referência e comprovantes de trabalho anteriores.',
    created_at: '2024-03-15'
  },
]

export const mockCases: Case[] = [
  {
    id: 'c1', user_id: '1', type: 'marriage', status: 'completed',
    title: 'Green Card por Casamento - João & Sarah',
    created_at: '2024-02-15', updated_at: '2024-03-01',
    score: 62,
    score_breakdown: {
      overall: 62, consistency: 45, completeness: 70, documentary: 55,
      chronological: 50, evidence_quality: 65, risk_signals: 75, relationship_stability: 60
    },
    issues: [],
    answers: {
      full_name: 'João Silva', marriage_date: '2023-07-15',
      relationship_start: '2021-01-10', spouse_name: 'Sarah Johnson', cohabitation_years: 2
    }
  },
  {
    id: 'c2', user_id: '2', type: 'work_visa', status: 'completed',
    title: 'H-1B - Engenharia de Software',
    created_at: '2024-03-10', updated_at: '2024-03-15',
    score: 81,
    score_breakdown: {
      overall: 81, consistency: 85, completeness: 90, documentary: 75,
      chronological: 88, evidence_quality: 70, risk_signals: 82, employment_stability: 85
    },
    issues: [],
    answers: {
      full_name: 'Maria Santos', job_title: 'Software Engineer',
      salary: 95000, employer: 'TechCorp Inc', years_experience: 5
    }
  },
  {
    id: 'c3', user_id: '3', type: 'marriage', status: 'in_progress',
    title: 'Green Card por Casamento - Carlos & Emily',
    created_at: '2024-03-20', updated_at: '2024-03-25',
    score: 38,
    score_breakdown: {
      overall: 38, consistency: 30, completeness: 40, documentary: 35,
      chronological: 25, evidence_quality: 45, risk_signals: 55, relationship_stability: 35
    },
    issues: [],
    answers: {}
  },
  {
    id: 'c4', user_id: '4', type: 'work_visa', status: 'draft',
    title: 'Visto de Trabalho - TN Visa',
    created_at: '2024-03-25', updated_at: '2024-03-25',
    score: undefined,
    issues: [],
    answers: {}
  },
]

export const mockScoringRules: ScoringRule[] = [
  { id: 'r1', category: 'consistency', weight: 20, description: 'Consistência entre as informações fornecidas', enabled: true },
  { id: 'r2', category: 'completeness', weight: 20, description: 'Completude dos dados do formulário', enabled: true },
  { id: 'r3', category: 'documentary', weight: 20, description: 'Força documental das evidências', enabled: true },
  { id: 'r4', category: 'chronological', weight: 15, description: 'Coerência cronológica das informações', enabled: true },
  { id: 'r5', category: 'evidence_quality', weight: 15, description: 'Qualidade das evidências apresentadas', enabled: true },
  { id: 'r6', category: 'risk_signals', weight: 10, description: 'Ausência de sinais de risco', enabled: true },
]

export const mockRequiredDocuments: RequiredDocument[] = [
  { id: 'd1', case_type: 'marriage', name: 'Certidão de Casamento', description: 'Cópia autenticada da certidão de casamento', required: true, order: 1 },
  { id: 'd2', case_type: 'marriage', name: 'Passaporte Válido', description: 'Passaporte com validade mínima de 6 meses', required: true, order: 2 },
  { id: 'd3', case_type: 'marriage', name: 'Fotos do Casal', description: 'Fotos juntos ao longo do relacionamento', required: true, order: 3 },
  { id: 'd4', case_type: 'marriage', name: 'Comprovante de Residência Conjunta', description: 'Contas e contratos com ambos os nomes', required: true, order: 4 },
  { id: 'd5', case_type: 'marriage', name: 'Declaração de IR Conjunta', description: 'Declarações de imposto de renda em conjunto', required: false, order: 5 },
  { id: 'd6', case_type: 'marriage', name: 'Correspondências Conjuntas', description: 'Correspondências endereçadas ao casal', required: false, order: 6 },
  { id: 'd7', case_type: 'work_visa', name: 'Carta de Oferta de Emprego', description: 'Carta oficial da empresa patrocinadora', required: true, order: 1 },
  { id: 'd8', case_type: 'work_visa', name: 'Diploma/Certificados', description: 'Diplomas e certificações acadêmicas', required: true, order: 2 },
  { id: 'd9', case_type: 'work_visa', name: 'CV/Currículo', description: 'Currículo detalhado com histórico profissional', required: true, order: 3 },
  { id: 'd10', case_type: 'work_visa', name: 'Comprovantes de Experiência', description: 'Cartas de referência de empregos anteriores', required: true, order: 4 },
  { id: 'd11', case_type: 'work_visa', name: 'Licenças Profissionais', description: 'Licenças e certificações da área', required: false, order: 5 },
]
