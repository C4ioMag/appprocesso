import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, Check, Briefcase } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { validateWorkVisaCase } from '@/engine/validator'
import { calculateScore } from '@/engine/scorer'

interface Props {
  onComplete: (caseId: string) => void
  onBack: () => void
}

const steps = ['Dados Pessoais', 'Status Migratório', 'Experiência Profissional', 'Empresa Patrocinadora', 'Documentação', 'Revisão']

const schemas = [
  z.object({
    full_name: z.string().min(3, 'Obrigatório'),
    birth_date: z.string().min(1, 'Obrigatório'),
    nationality: z.string().min(2, 'Obrigatório'),
    passport_number: z.string().min(5, 'Obrigatório'),
  }),
  z.object({
    us_entry_date: z.string().min(1, 'Obrigatório'),
    current_visa_status: z.string().min(1, 'Obrigatório'),
    us_stay_years: z.coerce.number().min(0),
    prior_visa_violations: z.string(),
  }),
  z.object({
    job_title: z.string().min(2, 'Obrigatório'),
    years_experience: z.coerce.number().min(0),
    employment_start: z.string().min(1, 'Obrigatório'),
    highest_degree: z.string().min(1, 'Obrigatório'),
    field_of_study: z.string().min(2, 'Obrigatório'),
    graduation_year: z.coerce.number().min(1970).max(2030),
  }),
  z.object({
    employer: z.string().min(2, 'Obrigatório'),
    employer_address: z.string().min(5, 'Obrigatório'),
    salary: z.coerce.number().min(1, 'Obrigatório'),
    visa_type: z.string().min(1, 'Obrigatório'),
    start_date: z.string().min(1, 'Obrigatório'),
  }),
  z.object({
    has_offer_letter: z.string(),
    has_degree: z.string(),
    has_resume: z.string(),
    has_references: z.string(),
    additional_notes: z.string(),
  }),
]

export function WorkVisaForm({ onComplete, onBack }: Props) {
  const [currentStep, setCurrentStep] = useState(0)
  const [allData, setAllData] = useState<Record<string, unknown>>({})

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const form = useForm<any>({
    resolver: zodResolver(schemas[currentStep] ?? z.object({})),
    defaultValues: allData,
  })

  const handleNext = form.handleSubmit((data) => {
    const merged = { ...allData, ...data }
    setAllData(merged)
    if (currentStep < steps.length - 2) {
      setCurrentStep(s => s + 1)
    } else {
      const issues = validateWorkVisaCase(merged)
      const scoreBreakdown = calculateScore({
        answers: merged,
        issues,
        caseType: 'work_visa',
        documentsUploaded: [
          ...(merged.has_offer_letter === 'yes' ? ['carta_oferta'] : []),
          ...(merged.has_degree === 'yes' ? ['diploma'] : []),
          ...(merged.has_resume === 'yes' ? ['curriculo'] : []),
          ...(merged.has_references === 'yes' ? ['comprovante_experiencia'] : []),
        ],
      })
      const caseId = `new-${Date.now()}`
      sessionStorage.setItem(`case_${caseId}`, JSON.stringify({
        id: caseId,
        type: 'work_visa',
        status: 'completed',
        title: `Visto de Trabalho - ${String(merged.job_title ?? '')} @ ${String(merged.employer ?? '')}`,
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

  const isReview = currentStep === steps.length - 1

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <Briefcase className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Visto de Trabalho</h1>
          <p className="text-sm text-gray-500">Etapa {currentStep + 1} de {steps.length}</p>
        </div>
      </div>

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
        <CardHeader><CardTitle>{steps[currentStep]}</CardTitle></CardHeader>
        <CardContent>
          {isReview ? (
            <ReviewStep data={allData} />
          ) : (
            <form onSubmit={handleNext} className="space-y-5">
              {currentStep === 0 && <PersonalFields form={form} />}
              {currentStep === 1 && <MigrationFields form={form} />}
              {currentStep === 2 && <ExperienceFields form={form} />}
              {currentStep === 3 && <EmployerFields form={form} />}
              {currentStep === 4 && <DocsFields form={form} />}
              <div className="flex justify-between pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => currentStep === 0 ? onBack() : setCurrentStep(s => s - 1)}>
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
              <Button type="button" variant="outline" onClick={() => setCurrentStep(s => s - 1)}>
                <ArrowLeft className="h-4 w-4" /> Voltar
              </Button>
              <Button onClick={() => handleNext()}>
                Gerar Análise <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function PersonalFields({ form }: { form: any }) {
  const { register, formState: { errors } } = form
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FF label="Nome completo" error={errors.full_name?.message}><Input {...register('full_name')} placeholder="Maria Santos" /></FF>
      <FF label="Data de nascimento" error={errors.birth_date?.message}><Input type="date" {...register('birth_date')} /></FF>
      <FF label="Nacionalidade" error={errors.nationality?.message}><Input {...register('nationality')} placeholder="Brasileira" /></FF>
      <FF label="Nº Passaporte" error={errors.passport_number?.message}><Input {...register('passport_number')} placeholder="AA123456" /></FF>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function MigrationFields({ form }: { form: any }) {
  const { register, formState: { errors } } = form
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FF label="Data entrada EUA" error={errors.us_entry_date?.message}><Input type="date" {...register('us_entry_date')} /></FF>
      <FF label="Status migratório atual" error={errors.current_visa_status?.message}>
        <Select {...register('current_visa_status')}>
          <option value="">Selecione...</option>
          <option value="F-1">F-1 (Estudante)</option>
          <option value="H-1B">H-1B (Trabalho)</option>
          <option value="B-1">B-1 (Negócios)</option>
          <option value="other">Outro</option>
        </Select>
      </FF>
      <FF label="Anos nos EUA" error={errors.us_stay_years?.message}><Input type="number" min="0" {...register('us_stay_years')} /></FF>
      <FF label="Violações de visto?" error={errors.prior_visa_violations?.message}>
        <Select {...register('prior_visa_violations')}>
          <option value="">Selecione...</option>
          <option value="none">Nenhuma</option>
          <option value="overstay">Permanência além do prazo</option>
          <option value="other">Outra</option>
        </Select>
      </FF>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ExperienceFields({ form }: { form: any }) {
  const { register, formState: { errors } } = form
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FF label="Cargo pretendido" error={errors.job_title?.message}><Input {...register('job_title')} placeholder="Software Engineer" /></FF>
      <FF label="Anos de experiência" error={errors.years_experience?.message}><Input type="number" min="0" {...register('years_experience')} /></FF>
      <FF label="Início da carreira na área" error={errors.employment_start?.message}><Input type="date" {...register('employment_start')} /></FF>
      <FF label="Grau de escolaridade" error={errors.highest_degree?.message}>
        <Select {...register('highest_degree')}>
          <option value="">Selecione...</option>
          <option value="bachelor">Graduação (Bacharelado)</option>
          <option value="master">Mestrado</option>
          <option value="phd">Doutorado</option>
          <option value="associate">Tecnólogo/Associado</option>
        </Select>
      </FF>
      <FF label="Área de formação" error={errors.field_of_study?.message}><Input {...register('field_of_study')} placeholder="Ciência da Computação" /></FF>
      <FF label="Ano de graduação" error={errors.graduation_year?.message}><Input type="number" min="1970" max="2030" {...register('graduation_year')} placeholder="2018" /></FF>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function EmployerFields({ form }: { form: any }) {
  const { register, formState: { errors } } = form
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FF label="Nome da empresa" error={errors.employer?.message}><Input {...register('employer')} placeholder="TechCorp Inc." /></FF>
      <FF label="Salário anual (USD)" error={errors.salary?.message}><Input type="number" min="1" {...register('salary')} placeholder="90000" /></FF>
      <FF label="Tipo de visto solicitado" error={errors.visa_type?.message}>
        <Select {...register('visa_type')}>
          <option value="">Selecione...</option>
          <option value="H-1B">H-1B</option>
          <option value="L-1A">L-1A</option>
          <option value="L-1B">L-1B</option>
          <option value="O-1A">O-1A</option>
          <option value="TN">TN</option>
          <option value="EB-1">EB-1</option>
          <option value="EB-2">EB-2 / NIW</option>
        </Select>
      </FF>
      <FF label="Data de início prevista" error={errors.start_date?.message}><Input type="date" {...register('start_date')} /></FF>
      <FF label="Endereço da empresa" error={errors.employer_address?.message} className="md:col-span-2">
        <Input {...register('employer_address')} placeholder="100 Tech Ave, San Francisco, CA 94105" />
      </FF>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function DocsFields({ form }: { form: any }) {
  const { register } = form
  const docs = [
    { key: 'has_offer_letter', label: 'Carta de oferta de emprego' },
    { key: 'has_degree', label: 'Diploma/certificados acadêmicos' },
    { key: 'has_resume', label: 'CV/Currículo atualizado' },
    { key: 'has_references', label: 'Cartas de referência profissional' },
  ]
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Quais documentos você já possui?</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {docs.map(d => (
          <FF key={d.key} label={d.label}>
            <Select {...register(d.key)}>
              <option value="">Não possuo</option>
              <option value="yes">Sim, tenho</option>
              <option value="partial">Parcialmente</option>
            </Select>
          </FF>
        ))}
      </div>
      <FF label="Observações adicionais">
        <Textarea {...register('additional_notes')} placeholder="Informações complementares sobre o caso..." rows={4} />
      </FF>
    </div>
  )
}

function ReviewStep({ data }: { data: Record<string, unknown> }) {
  const fields = [
    { label: 'Nome', key: 'full_name' },
    { label: 'Cargo', key: 'job_title' },
    { label: 'Empresa', key: 'employer' },
    { label: 'Salário', key: 'salary' },
    { label: 'Tipo de visto', key: 'visa_type' },
    { label: 'Anos de exp.', key: 'years_experience' },
    { label: 'Status migratório', key: 'current_visa_status' },
  ]
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Revise as informações antes de gerar a análise:</p>
      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
        {fields.map(f => (
          <div key={f.key} className="flex justify-between text-sm">
            <span className="text-gray-500">{f.label}:</span>
            <span className="font-medium text-gray-900">
              {f.key === 'salary' ? `$${Number(data[f.key] ?? 0).toLocaleString()}` : String(data[f.key] ?? '—')}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function FF({ label, error, children, className }: {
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
