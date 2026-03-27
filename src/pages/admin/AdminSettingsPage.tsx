import { useState } from 'react'
import { Save, Settings, Sliders, FileText } from 'lucide-react'
import { mockScoringRules, mockRequiredDocuments } from '@/lib/mock-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import type { ScoringRule } from '@/types'

const categoryLabels: Record<string, string> = {
  consistency: 'Consistência',
  completeness: 'Completude',
  documentary: 'Documentação',
  chronological: 'Cronologia',
  evidence_quality: 'Qualidade de Evidências',
  risk_signals: 'Sinais de Risco',
}

export function AdminSettingsPage() {
  const [rules, setRules] = useState<ScoringRule[]>(mockScoringRules)
  const [saved, setSaved] = useState(false)

  const updateWeight = (id: string, weight: number) => {
    setRules(prev => prev.map(r => r.id === r.id && r.id === id ? { ...r, weight } : r))
  }

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r))
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const totalWeight = rules.filter(r => r.enabled).reduce((a, r) => a + r.weight, 0)
  const marriageDocs = mockRequiredDocuments.filter(d => d.case_type === 'marriage')
  const workDocs = mockRequiredDocuments.filter(d => d.case_type === 'work_visa')

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-500 mt-1">Gerencie os pesos do score e critérios de validação</p>
      </div>

      {/* Scoring Rules */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-blue-600" /> Pesos do Score
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Total:</span>
            <Badge variant={totalWeight === 100 ? 'success' : 'warning'}>{totalWeight}%</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {totalWeight !== 100 && (
            <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
              Os pesos devem somar 100%. Atualmente somam {totalWeight}%.
            </div>
          )}
          {rules.map(rule => (
            <div key={rule.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
              <button
                className={`w-10 h-5 rounded-full transition-colors flex-shrink-0 ${rule.enabled ? 'bg-blue-600' : 'bg-gray-300'}`}
                onClick={() => toggleRule(rule.id)}
              >
                <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform mx-0.5 ${rule.enabled ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{categoryLabels[rule.category] ?? rule.category}</p>
                <p className="text-xs text-gray-500">{rule.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Label className="text-xs text-gray-500">Peso (%):</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={rule.weight}
                  onChange={e => updateWeight(rule.id, Number(e.target.value))}
                  className="w-20 h-8 text-sm"
                  disabled={!rule.enabled}
                />
              </div>
            </div>
          ))}
          <Button onClick={handleSave} className="mt-2">
            <Save className="h-4 w-4" />
            {saved ? 'Salvo!' : 'Salvar configurações'}
          </Button>
        </CardContent>
      </Card>

      {/* Required Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" /> Checklist de documentos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-pink-500 rounded-full" /> Casamento / Green Card
              </p>
              <div className="space-y-2">
                {marriageDocs.map(d => (
                  <div key={d.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg text-sm">
                    <div>
                      <span className="font-medium text-gray-900">{d.name}</span>
                      <span className="text-gray-500 ml-2 text-xs">— {d.description}</span>
                    </div>
                    <Badge variant={d.required ? 'destructive' : 'secondary'}>
                      {d.required ? 'Obrigatório' : 'Opcional'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full" /> Visto de Trabalho
              </p>
              <div className="space-y-2">
                {workDocs.map(d => (
                  <div key={d.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg text-sm">
                    <div>
                      <span className="font-medium text-gray-900">{d.name}</span>
                      <span className="text-gray-500 ml-2 text-xs">— {d.description}</span>
                    </div>
                    <Badge variant={d.required ? 'destructive' : 'secondary'}>
                      {d.required ? 'Obrigatório' : 'Opcional'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Platform settings */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5 text-blue-600" />Configurações da plataforma</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Nome da plataforma</Label>
              <Input defaultValue="VisaCheck" />
            </div>
            <div className="space-y-1.5">
              <Label>Email de suporte</Label>
              <Input defaultValue="suporte@visacheck.com" type="email" />
            </div>
          </div>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4" />
            {saved ? 'Salvo!' : 'Salvar'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
