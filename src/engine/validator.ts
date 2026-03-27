import type { ValidationIssue, IssueType, IssueSeverity } from '@/types'

type IssueInput = Omit<ValidationIssue, 'id' | 'case_id' | 'created_at'>

function makeIssue(input: IssueInput): IssueInput {
  return input
}

// ─── Text Validators ───────────────────────────────────────────────────────

function detectTypos(value: string): boolean {
  // Simple heuristic: repeated chars, all caps, very short non-initial words
  const suspiciousPatterns = [
    /(.)\1{3,}/, // 4+ repeated chars
    /\b[a-z]{1,2}\b.*\b[a-z]{1,2}\b.*\b[a-z]{1,2}\b/, // too many short words
  ]
  return suspiciousPatterns.some(p => p.test(value))
}

function namesMatch(a: string, b: string): boolean {
  const normalize = (s: string) =>
    s.toLowerCase().trim().replace(/\s+/g, ' ').replace(/[^a-záàâãéèêíïóôõöúùûü ]/gi, '')
  return normalize(a) === normalize(b)
}

function monthsBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA)
  const b = new Date(dateB)
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth())
}

// ─── Marriage Case Validators ──────────────────────────────────────────────

export function validateMarriageCase(answers: Record<string, unknown>): IssueInput[] {
  const issues: IssueInput[] = []

  const {
    full_name, spouse_name, spouse_name_doc,
    marriage_date, relationship_start,
    cohabitation_start, cohabitation_years,
    years_married,
    us_entry_date, us_stay_years,
    num_children, num_children_docs,
  } = answers as Record<string, string | number>

  // 1. Name consistency
  if (spouse_name && spouse_name_doc && !namesMatch(String(spouse_name), String(spouse_name_doc))) {
    issues.push(makeIssue({
      type: 'typo' as IssueType,
      severity: 'major' as IssueSeverity,
      field: 'spouse_name',
      title: 'Nome do cônjuge divergente',
      description: `Nome informado no formulário ("${spouse_name}") difere do nome no documento ("${spouse_name_doc}").`,
      suggestion: 'Verifique a ortografia e padronize o nome em todos os campos.',
    }))
  }

  // 2. Typo detection on main name
  if (full_name && detectTypos(String(full_name))) {
    issues.push(makeIssue({
      type: 'typo' as IssueType,
      severity: 'minor' as IssueSeverity,
      field: 'full_name',
      title: 'Possível erro de digitação no nome',
      description: `O nome "${full_name}" pode conter um erro de digitação.`,
      suggestion: 'Revise o nome e certifique-se de que está correto.',
    }))
  }

  // 3. Marriage date vs years_married
  if (marriage_date && years_married) {
    const actualMonths = monthsBetween(String(marriage_date), new Date().toISOString())
    const declaredMonths = Number(years_married) * 12
    if (Math.abs(actualMonths - declaredMonths) > 14) {
      issues.push(makeIssue({
        type: 'inconsistency' as IssueType,
        severity: 'critical' as IssueSeverity,
        field: 'years_married',
        title: 'Tempo de casamento inconsistente',
        description: `Você declarou ${years_married} ano(s) de casamento, mas a data informada indica aproximadamente ${Math.floor(actualMonths / 12)} ano(s) e ${actualMonths % 12} mês(es).`,
        suggestion: 'Corrija o tempo de casamento para corresponder à data informada.',
      }))
    }
  }

  // 4. Relationship start vs marriage date
  if (relationship_start && marriage_date) {
    const months = monthsBetween(String(relationship_start), String(marriage_date))
    if (months < 0) {
      issues.push(makeIssue({
        type: 'inconsistency' as IssueType,
        severity: 'critical' as IssueSeverity,
        field: 'relationship_start',
        title: 'Relacionamento iniciado após o casamento',
        description: 'A data de início do relacionamento é posterior à data de casamento, o que é logicamente impossível.',
        suggestion: 'Verifique e corrija as datas de início do relacionamento e do casamento.',
      }))
    } else if (months < 6) {
      issues.push(makeIssue({
        type: 'inconsistency' as IssueType,
        severity: 'major' as IssueSeverity,
        field: 'relationship_start',
        title: 'Relacionamento muito curto antes do casamento',
        description: `O relacionamento durou apenas ${months} meses antes do casamento. Isso pode levantar questões sobre a autenticidade da relação.`,
        suggestion: 'Tenha evidências sólidas da evolução do relacionamento nesse período.',
      }))
    }
  }

  // 5. Cohabitation vs relationship
  if (cohabitation_start && relationship_start) {
    const months = monthsBetween(String(relationship_start), String(cohabitation_start))
    if (months < 0) {
      issues.push(makeIssue({
        type: 'inconsistency' as IssueType,
        severity: 'major' as IssueSeverity,
        field: 'cohabitation_start',
        title: 'Moradia conjunta antes do relacionamento',
        description: 'A data de início de moradia conjunta é anterior ao início do relacionamento.',
        suggestion: 'Verifique as datas de início do relacionamento e da coabitação.',
      }))
    }
  }

  // 6. cohabitation_years vs actual
  if (cohabitation_start && cohabitation_years) {
    const actual = monthsBetween(String(cohabitation_start), new Date().toISOString())
    const declared = Number(cohabitation_years) * 12
    if (Math.abs(actual - declared) > 14) {
      issues.push(makeIssue({
        type: 'inconsistency' as IssueType,
        severity: 'major' as IssueSeverity,
        field: 'cohabitation_years',
        title: 'Tempo de coabitação inconsistente',
        description: `Declarou ${cohabitation_years} ano(s) de moradia conjunta, mas a data indica aproximadamente ${Math.floor(actual / 12)} ano(s).`,
        suggestion: 'Corrija o tempo de moradia conjunta.',
      }))
    }
  }

  // 7. US stay inconsistency
  if (us_entry_date && us_stay_years) {
    const actual = monthsBetween(String(us_entry_date), new Date().toISOString())
    const declared = Number(us_stay_years) * 12
    if (Math.abs(actual - declared) > 14) {
      issues.push(makeIssue({
        type: 'inconsistency' as IssueType,
        severity: 'major' as IssueSeverity,
        field: 'us_stay_years',
        title: 'Tempo nos EUA inconsistente',
        description: `Declarou ${us_stay_years} ano(s) nos EUA, mas a data de entrada indica ${Math.floor(actual / 12)} ano(s).`,
        suggestion: 'Corrija o tempo de permanência nos EUA.',
      }))
    }
  }

  // 8. Number of children conflict
  if (num_children !== undefined && num_children_docs !== undefined) {
    if (Number(num_children) !== Number(num_children_docs)) {
      issues.push(makeIssue({
        type: 'conflict' as IssueType,
        severity: 'major' as IssueSeverity,
        field: 'num_children',
        title: 'Número de filhos divergente',
        description: `Declarou ${num_children} filho(s) no formulário, mas os documentos indicam ${num_children_docs}.`,
        suggestion: 'Verifique e corrija o número de filhos.',
      }))
    }
  }

  return issues
}

// ─── Work Visa Validators ──────────────────────────────────────────────────

export function validateWorkVisaCase(answers: Record<string, unknown>): IssueInput[] {
  const issues: IssueInput[] = []

  const {
    full_name,
    years_experience, employment_start,
    salary, salary_doc,
    degree_year, graduation_year,
    us_entry_date, us_stay_years,
    job_title, job_title_doc,
  } = answers as Record<string, string | number>

  // 1. Name typo
  if (full_name && detectTypos(String(full_name))) {
    issues.push(makeIssue({
      type: 'typo' as IssueType,
      severity: 'minor' as IssueSeverity,
      field: 'full_name',
      title: 'Possível erro de digitação no nome',
      description: `O nome "${full_name}" pode conter um erro de digitação.`,
      suggestion: 'Revise o nome.',
    }))
  }

  // 2. Experience years vs start date
  if (employment_start && years_experience) {
    const actual = monthsBetween(String(employment_start), new Date().toISOString())
    const declared = Number(years_experience) * 12
    if (Math.abs(actual - declared) > 18) {
      issues.push(makeIssue({
        type: 'inconsistency' as IssueType,
        severity: 'major' as IssueSeverity,
        field: 'years_experience',
        title: 'Anos de experiência inconsistentes',
        description: `Declarou ${years_experience} anos de experiência, mas a data de início indica ${Math.floor(actual / 12)} anos.`,
        suggestion: 'Corrija o número de anos de experiência profissional.',
      }))
    }
  }

  // 3. Salary conflict with document
  if (salary && salary_doc && Math.abs(Number(salary) - Number(salary_doc)) > 5000) {
    issues.push(makeIssue({
      type: 'conflict' as IssueType,
      severity: 'critical' as IssueSeverity,
      field: 'salary',
      title: 'Salário divergente nos documentos',
      description: `O salário declarado ($${salary}) difere do valor no documento ($${salary_doc}) por mais de $5.000.`,
      suggestion: 'Verifique o salário correto com a empresa patrocinadora.',
    }))
  }

  // 4. Job title mismatch
  if (job_title && job_title_doc && !namesMatch(String(job_title), String(job_title_doc))) {
    issues.push(makeIssue({
      type: 'conflict' as IssueType,
      severity: 'major' as IssueSeverity,
      field: 'job_title',
      title: 'Cargo divergente',
      description: `O cargo declarado ("${job_title}") difere do cargo no documento ("${job_title_doc}").`,
      suggestion: 'Alinhe o cargo exato com a empresa patrocinadora.',
    }))
  }

  // 5. Degree year logical check
  if (degree_year && graduation_year && Number(degree_year) !== Number(graduation_year)) {
    issues.push(makeIssue({
      type: 'inconsistency' as IssueType,
      severity: 'minor' as IssueSeverity,
      field: 'graduation_year',
      title: 'Ano de formação inconsistente',
      description: `Ano do diploma (${degree_year}) difere do ano de graduação declarado (${graduation_year}).`,
      suggestion: 'Confirme o ano correto de conclusão do curso.',
    }))
  }

  // 6. US stay check
  if (us_entry_date && us_stay_years) {
    const actual = monthsBetween(String(us_entry_date), new Date().toISOString())
    const declared = Number(us_stay_years) * 12
    if (Math.abs(actual - declared) > 14) {
      issues.push(makeIssue({
        type: 'inconsistency' as IssueType,
        severity: 'major' as IssueSeverity,
        field: 'us_stay_years',
        title: 'Tempo nos EUA inconsistente',
        description: `Declarou ${us_stay_years} ano(s) nos EUA, mas a data de entrada indica ${Math.floor(actual / 12)} ano(s).`,
        suggestion: 'Corrija o tempo de permanência nos EUA.',
      }))
    }
  }

  return issues
}
