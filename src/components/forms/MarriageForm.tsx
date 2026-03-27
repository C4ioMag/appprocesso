import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, Check, Heart } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { validateMarriageCase } from '@/engine/validator'
import { calculateScore } from '@/engine/scorer'

interface Props {
  onComplete: (caseId: string) => void
  onBack: () => void
}

const steps = [
  'Dados Pessoais',
  'Histórico Migratório',
  'Dados do Relacionamento',
  'Dados do Cônjuge',
  'Evidências',
  'Revisão',
]

const step1Schema = z.object({
  full_name: z.string().min(3, 'Nome obrigatório'),
  birth_date: z.string().min(1, 'Data de nascimento obrigatória'),
  nationality: z.string().min(2, 'Nacionalidade obrigatória'),
  passport_number: z.string().min(5, 'Número do passaporte obrigatório'),
  current_address: z.string().min(5, 'Endereço obrigatório'),
})

const step2Schema = z.object({
  us_entry_date: z.string().min(1, 'Data de entrada obrigatória'),
  current_visa_status: z.string().min(1, 'Status migratório obrigatório'),
  us_stay_years: z.coerce.number().min(0, 'Valor inválido'),
  prior_visa_violations: z.string(),
})

const step3Schema = z.object({
  relationship_start: z.string().min(1, 'Data de início obrigatória'),
  marriage_date: z.string().min(1, 'Data de casamento obrigatória'),
  years_married: z.coerce.number().min(0, 'Valor inválido'),
  cohabitation_start: z.string().min(1, 'Data de coabitação obrigatória'),
  cohabitation_years: z.coerce.number().min(0, 'Valor inválido'),
  how_met: z.string().min(10, 'Descreva como se conheceram'),
})

const step4Schema = z.object({
  spouse_name: z.string().min(3, 'Nome do cônjuge obrigatório'),
  spouse_nationality: z.string().min(2, 'Obrigatório'),
  spouse_status: z.string().min(1, 'Obrigatório'),
  spouse_birth_date: z.string().min(1, 'Obrigatório'),
  num_children: z.coerce.number().min(0),
})

const step5Schema = z.object({
  evidence_photos: z.string(),
  evidence_travel: z.string(),
  evidence_communication: z.string(),
  evidence_financial: z.string(),
  additional_notes: z.string(),
})


export function MarriageForm({ onComplete, onBack }: Props) {
  const [currentStep, setCurrentStep] = useState(0)
  const [allData, setAllData] = useState<Record<string, unknown>>({})

  const schemas = [step1Schema, step2Schema, step3Schema, step4Schema, step5Schema]
  const currentSchema = schemas[currentStep] ?? z.object({})

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const form = useForm<any>({
    resolver: zodResolver(currentSchema),
    defaultValues: allData,
  })

  const handleNext = form.handleSubmit((data) => {
    const merged = { ...allData, ...data }
    setAllData(merged)
    if (currentStep < steps.length - 2) {
      setCurrentStep(s => s + 1)
    } else {
      // Final step: compute score and redirect
      const issues = validateMarriageCase(merged)
      const scoreBreakdown = calculateScore({
        answers: merged,
        issues,
        caseType: 'marriage',
        documentsUploaded: [],
      })
      // Store result in sessionStorage for the result page
      const caseId = `new-${Date.now()}`
      sessionStorage.setItem(`case_${caseId}`, JSON.stringify({
        id: caseId,
        type: 'marriage',
        status: 'completed',
        title: `Green Card por Casamento - ${String(merged.full_name ?? '')}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        score: scoreBreakdown.overall,
        score_breakdown: scoreBreakdown,
        issues: issues.map((i, idx) => ({ ...i, id: `issue-${idx}`, case_id: caseId, created_at: new Date().toISOString() })),
        answers: merged,
      }))
      onComplete(caseId)
    }
  })

  const handleBack = () => {
    if (currentStep === 0) onBack()
    else setCurrentStep(s => s - 1)
  }

  const isReview = currentStep === steps.length - 1

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center">
          <Heart className="h-5 w-5 text-pink-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Green Card por Casamento</h1>
          <p className="text-sm text-gray-500">Etapa {currentStep + 1} de {steps.length}</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-1">
        {steps.map((s, i) => (
          <div key={s} className="flex-1 flex items-center gap-1">
            <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold shrink-0 transition-colors ${
              i < currentStep ? 'bg-blue-600 text-white' :
              i === currentStep ? 'bg-blue-600 text-white ring-4 ring-blue-100' :
              'bg-gray-200 text-gray-500'
            }`}>
              {i < currentStep ? <Check className="h-3 w-3" /> : i + 1}
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 ${i < currentStep ? 'bg-blue-600' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[currentStep]}</CardTitle>
        </CardHeader>
        <CardContent>
          {isReview ? (
            <ReviewStep data={allData} />
          ) : (
            <form onSubmit={handleNext} className="space-y-5">
              {currentStep === 0 && <Step1Fields form={form} />}
              {currentStep === 1 && <Step2Fields form={form} />}
              {currentStep === 2 && <Step3Fields form={form} />}
              {currentStep === 3 && <Step4Fields form={form} />}
              {currentStep === 4 && <Step5Fields form={form} />}

              <div className="flex justify-between pt-4 border-t">
                <Button type="button" variant="outline" onClick={handleBack}>
                  <ArrowLeft className="h-4 w-4" /> Voltar
                </Button>
                <Button type="submit">
                  {currentStep === steps.length - 2 ? 'Revisar' : 'Continuar'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          )}

          {isReview && (
            <div className="flex justify-between pt-4 border-t">
              <Button type="button" variant="outline" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" /> Voltar
              </Button>
              <Button onClick={() => handleNext()}>
                Gerar Análise
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Step1Fields({ form }: { form: any }) {
  const { register, formState: { errors } } = form
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField label="Nome completo" error={errors.full_name?.message}>
        <Input {...register('full_name')} placeholder="João Silva" />
      </FormField>
      <FormField label="Data de nascimento" error={errors.birth_date?.message}>
        <Input type="date" {...register('birth_date')} />
      </FormField>
      <FormField label="Nacionalidade" error={errors.nationality?.message}>
        <Input {...register('nationality')} placeholder="Brasileira" />
      </FormField>
      <FormField label="Número do passaporte" error={errors.passport_number?.message}>
        <Input {...register('passport_number')} placeholder="AA123456" />
      </FormField>
      <FormField label="Endereço atual (EUA)" error={errors.current_address?.message} className="md:col-span-2">
        <Input {...register('current_address')} placeholder="123 Main St, Miami, FL 33101" />
      </FormField>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Step2Fields({ form }: { form: any }) {
  const { register, formState: { errors } } = form
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField label="Data de entrada nos EUA" error={errors.us_entry_date?.message}>
        <Input type="date" {...register('us_entry_date')} />
      </FormField>
      <FormField label="Status migratório atual" error={errors.current_visa_status?.message}>
        <Select {...register('current_visa_status')}>
          <option value="">Selecione...</option>
          <option value="B-2">B-2 (Turista)</option>
          <option value="F-1">F-1 (Estudante)</option>
          <option value="H-1B">H-1B (Trabalho)</option>
          <option value="undocumented">Sem documentação</option>
          <option value="other">Outro</option>
        </Select>
      </FormField>
      <FormField label="Anos nos EUA" error={errors.us_stay_years?.message}>
        <Input type="number" min="0" {...register('us_stay_years')} placeholder="2" />
      </FormField>
      <FormField label="Violações anteriores de visto?" error={errors.prior_visa_violations?.message}>
        <Select {...register('prior_visa_violations')}>
          <option value="">Selecione...</option>
          <option value="none">Nenhuma</option>
          <option value="overstay">Permanência além do prazo</option>
          <option value="other">Outras</option>
        </Select>
      </FormField>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Step3Fields({ form }: { form: any }) {
  const { register, formState: { errors } } = form
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField label="Início do relacionamento" error={errors.relationship_start?.message}>
        <Input type="date" {...register('relationship_start')} />
      </FormField>
      <FormField label="Data de casamento" error={errors.marriage_date?.message}>
        <Input type="date" {...register('marriage_date')} />
      </FormField>
      <FormField label="Tempo de casamento (anos)" error={errors.years_married?.message}>
        <Input type="number" min="0" step="0.5" {...register('years_married')} placeholder="1.5" />
      </FormField>
      <FormField label="Início de moradia conjunta" error={errors.cohabitation_start?.message}>
        <Input type="date" {...register('cohabitation_start')} />
      </FormField>
      <FormField label="Tempo morando juntos (anos)" error={errors.cohabitation_years?.message}>
        <Input type="number" min="0" step="0.5" {...register('cohabitation_years')} placeholder="1" />
      </FormField>
      <FormField label="Como se conheceram?" error={errors.how_met?.message} className="md:col-span-2">
        <Textarea {...register('how_met')} placeholder="Descreva como vocês se conheceram..." rows={3} />
      </FormField>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Step4Fields({ form }: { form: any }) {
  const { register, formState: { errors } } = form
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField label="Nome completo do cônjuge" error={errors.spouse_name?.message}>
        <Input {...register('spouse_name')} placeholder="Sarah Johnson" />
      </FormField>
      <FormField label="Nacionalidade do cônjuge" error={errors.spouse_nationality?.message}>
        <Input {...register('spouse_nationality')} placeholder="Americana" />
      </FormField>
      <FormField label="Status do cônjuge" error={errors.spouse_status?.message}>
        <Select {...register('spouse_status')}>
          <option value="">Selecione...</option>
          <option value="citizen">Cidadão(ã) americano(a)</option>
          <option value="permanent_resident">Residente permanente (Green Card)</option>
        </Select>
      </FormField>
      <FormField label="Data de nascimento do cônjuge" error={errors.spouse_birth_date?.message}>
        <Input type="date" {...register('spouse_birth_date')} />
      </FormField>
      <FormField label="Número de filhos" error={errors.num_children?.message}>
        <Input type="number" min="0" {...register('num_children')} placeholder="0" />
      </FormField>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Step5Fields({ form }: { form: any }) {
  const { register } = form
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Marque quais evidências você possui para comprovar o relacionamento:</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { key: 'evidence_photos', label: 'Fotos do casal' },
          { key: 'evidence_travel', label: 'Comprovantes de viagem juntos' },
          { key: 'evidence_communication', label: 'Histórico de comunicação' },
          { key: 'evidence_financial', label: 'Contas financeiras conjuntas' },
        ].map(({ key, label }) => (
          <FormField key={key} label={label}>
            <Select {...register(key)}>
              <option value="">Não possuo</option>
              <option value="strong">Tenho (forte)</option>
              <option value="partial">Tenho parcialmente</option>
            </Select>
          </FormField>
        ))}
      </div>
      <FormField label="Observações adicionais">
        <Textarea {...register('additional_notes')} placeholder="Informações adicionais sobre o caso..." rows={4} />
      </FormField>
    </div>
  )
}

function ReviewStep({ data }: { data: Record<string, unknown> }) {
  const fields = [
    { label: 'Nome completo', key: 'full_name' },
    { label: 'Nacionalidade', key: 'nationality' },
    { label: 'Data de casamento', key: 'marriage_date' },
    { label: 'Início do relacionamento', key: 'relationship_start' },
    { label: 'Nome do cônjuge', key: 'spouse_name' },
    { label: 'Status migratório', key: 'current_visa_status' },
    { label: 'Data de entrada EUA', key: 'us_entry_date' },
  ]
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Revise as informações antes de gerar a análise:</p>
      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
        {fields.map(f => (
          <div key={f.key} className="flex justify-between text-sm">
            <span className="text-gray-500">{f.label}:</span>
            <span className="font-medium text-gray-900">{String(data[f.key] ?? '—')}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function FormField({ label, error, children, className }: {
  label: string; error?: string; children: React.ReactNode; className?: string
}) {
  return (
    <div className={`space-y-1.5 ${className ?? ''}`}>
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
