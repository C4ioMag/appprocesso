import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Heart, Briefcase, ArrowRight, Shield, CheckCircle2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MarriageForm } from '@/components/forms/MarriageForm'
import { WorkVisaForm } from '@/components/forms/WorkVisaForm'
import type { CaseType } from '@/types'

export function NewCasePage() {
  const [searchParams] = useSearchParams()
  const initialType = searchParams.get('type') as CaseType | null
  const [selectedType, setSelectedType] = useState<CaseType | null>(initialType)
  const navigate = useNavigate()

  const handleComplete = (caseId: string) => {
    navigate(`/cases/${caseId}`)
  }

  if (selectedType === 'marriage') {
    return <MarriageForm onComplete={handleComplete} onBack={() => setSelectedType(null)} />
  }

  if (selectedType === 'work_visa') {
    return <WorkVisaForm onComplete={handleComplete} onBack={() => setSelectedType(null)} />
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Escolha o tipo de análise</h1>
        <p className="text-gray-500 mt-2">Selecione o tipo de processo imigratório que deseja analisar</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TypeCard
          icon={<Heart className="h-8 w-8" />}
          title="Green Card por Casamento"
          description="Análise completa do seu processo baseado em casamento com cidadão americano ou residente permanente."
          features={['Validação de documentos', 'Análise de relacionamento', 'Detecção de inconsistências', 'Score do processo']}
          color="from-pink-500 to-rose-600"
          onClick={() => setSelectedType('marriage')}
        />
        <TypeCard
          icon={<Briefcase className="h-8 w-8" />}
          title="Visto de Trabalho"
          description="Avalie a força da sua candidatura para H-1B, L-1, O-1, EB-1, EB-2 e outros vistos de trabalho."
          features={['Validação de qualificações', 'Análise do patrocinador', 'Checklist de documentos', 'Score do processo']}
          color="from-blue-500 to-indigo-600"
          onClick={() => setSelectedType('work_visa')}
        />
      </div>

      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="p-5 flex items-start gap-3">
          <Shield className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Aviso importante</p>
            <p className="text-sm text-amber-700 mt-1">
              Esta plataforma fornece análises informativas baseadas em critérios internos.
              Não constitui consultoria jurídica e não garante aprovação do processo imigratório.
              Consulte sempre um advogado de imigração qualificado.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function TypeCard({ icon, title, description, features, color, onClick }: {
  icon: React.ReactNode; title: string; description: string
  features: string[]; color: string; onClick: () => void
}) {
  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all cursor-pointer group" onClick={onClick}>
      <CardContent className="p-0">
        <div className={`bg-gradient-to-br ${color} p-8 text-white`}>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">{icon}</div>
          <h3 className="text-xl font-bold mb-2">{title}</h3>
          <p className="text-sm text-white/85">{description}</p>
        </div>
        <div className="p-6 space-y-3">
          {features.map(f => (
            <div key={f} className="flex items-center gap-2 text-sm text-gray-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              {f}
            </div>
          ))}
          <Button className="w-full mt-4 group-hover:shadow-md transition-shadow">
            Iniciar análise
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
