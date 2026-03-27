import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date))
}

export function formatDateUS(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US').format(new Date(date))
}

export function getScoreLabel(score: number): { label: string; color: string; bg: string } {
  if (score >= 80) return { label: 'Forte', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' }
  if (score >= 60) return { label: 'Bom', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' }
  if (score >= 40) return { label: 'Regular', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' }
  return { label: 'Fraco', color: 'text-red-700', bg: 'bg-red-50 border-red-200' }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#10b981'
  if (score >= 60) return '#3b82f6'
  if (score >= 40) return '#f59e0b'
  return '#ef4444'
}

export function getScoreFactors(breakdown: {
  consistency: number; completeness: number; documentary: number;
  chronological: number; evidence_quality: number; risk_signals: number;
}): { positive: string[]; negative: string[] } {
  const positive: string[] = []
  const negative: string[] = []
  const checks: [keyof typeof breakdown, string, string][] = [
    ['completeness', 'Formulário bem preenchido', 'Formulário incompleto'],
    ['documentary', 'Documentação robusta', 'Documentação insuficiente'],
    ['consistency', 'Informações consistentes', 'Inconsistências detectadas'],
    ['chronological', 'Linha do tempo coerente', 'Datas inconsistentes'],
    ['evidence_quality', 'Evidências de qualidade', 'Evidências fracas'],
    ['risk_signals', 'Sem sinais de risco críticos', 'Sinais de risco identificados'],
  ]
  for (const [key, pos, neg] of checks) {
    const val = breakdown[key]
    if (val >= 70) positive.push(pos)
    else if (val < 50) negative.push(neg)
  }
  return { positive, negative }
}
