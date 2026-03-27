import { Link } from 'react-router-dom'
import {
  Shield, CheckCircle2, ArrowRight, Star, TrendingUp,
  Heart, Briefcase, AlertTriangle, FileText, Zap, Lock
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900">VisaCheck</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/auth/login">
              <Button variant="ghost" size="sm">Entrar</Button>
            </Link>
            <Link to="/auth/register">
              <Button size="sm">Começar grátis</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-600/20 via-transparent to-transparent" />
        <div className="relative max-w-6xl mx-auto px-6 py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-2 text-sm text-blue-300 mb-8">
            <Zap className="h-3.5 w-3.5" />
            Análise inteligente com IA de validação
          </div>
          <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6">
            Saiba a força do seu
            <span className="block bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              processo imigratório
            </span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10">
            Analise seu Green Card por casamento ou visto de trabalho.
            Identifique inconsistências, receba um score detalhado e saiba exatamente o que melhorar.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth/register">
              <Button size="lg" className="bg-blue-500 hover:bg-blue-400 text-white shadow-2xl shadow-blue-500/30 px-8">
                Analisar meu processo grátis
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/auth/login">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8">
                Já tenho conta
              </Button>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-8 mt-14 text-sm text-slate-400">
            {['100% confidencial', 'Resultado em minutos', 'Sem consultoria jurídica'].map(t => (
              <div key={t} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Types */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Tipos de análise disponíveis</h2>
            <p className="text-gray-500 text-lg">Escolha o tipo de processo que deseja avaliar</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                icon: <Heart className="h-8 w-8" />,
                title: 'Green Card por Casamento',
                description: 'Análise completa do processo I-130/I-485 para casamento com cidadão americano ou residente permanente.',
                features: ['Validação de datas e coerência', 'Análise de evidências do relacionamento', 'Detecção de inconsistências críticas', 'Score e checklist de documentos'],
                color: 'from-pink-500 to-rose-600',
              },
              {
                icon: <Briefcase className="h-8 w-8" />,
                title: 'Visto de Trabalho',
                description: 'Avaliação da petição para H-1B, L-1, O-1, EB-1, EB-2 NIW e outros vistos de trabalho nos EUA.',
                features: ['Validação de qualificações e experiência', 'Análise da empresa patrocinadora', 'Verificação de salário e cargo', 'Score e próximos passos'],
                color: 'from-blue-500 to-indigo-600',
              },
            ].map(item => (
              <Card key={item.title} className="overflow-hidden hover:shadow-xl transition-all">
                <CardContent className="p-0">
                  <div className={`bg-gradient-to-br ${item.color} p-8 text-white`}>
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-4">{item.icon}</div>
                    <h3 className="text-2xl font-bold mb-2">{item.title}</h3>
                    <p className="text-white/80">{item.description}</p>
                  </div>
                  <div className="p-6 space-y-3">
                    {item.features.map(f => (
                      <div key={f} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        {f}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Como funciona</h2>
            <p className="text-gray-500 text-lg">Em apenas 3 passos você recebe sua análise completa</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: <FileText className="h-6 w-6 text-blue-600" />, title: 'Preencha o formulário', desc: 'Responda as perguntas sobre seu processo imigratório de forma segura e confidencial.' },
              { step: '02', icon: <AlertTriangle className="h-6 w-6 text-amber-600" />, title: 'Análise automática', desc: 'Nosso motor de validação verifica consistências, datas, documentos e identificia fragilidades.' },
              { step: '03', icon: <TrendingUp className="h-6 w-6 text-emerald-600" />, title: 'Score e recomendações', desc: 'Receba um score detalhado, lista de melhorias e próximos passos recomendados.' },
            ].map(item => (
              <div key={item.step} className="text-center">
                <div className="relative inline-flex mb-4">
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center">{item.icon}</div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center">{item.step}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Score scale */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Entenda o score</h2>
            <p className="text-gray-500">Sua análise recebe uma nota de 0 a 100 baseada em critérios objetivos</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { range: '0 – 39', label: 'Fraco', color: 'text-red-700', bg: 'bg-red-50 border-red-200', desc: 'Processo com problemas críticos que precisam ser resolvidos urgentemente.' },
              { range: '40 – 59', label: 'Regular', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', desc: 'Há inconsistências importantes que podem comprometer o processo.' },
              { range: '60 – 79', label: 'Bom', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', desc: 'Processo em boas condições com alguns pontos de melhoria.' },
              { range: '80 – 100', label: 'Forte', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', desc: 'Processo bem estruturado com alta consistência e documentação robusta.' },
            ].map(s => (
              <div key={s.label} className={`p-5 rounded-xl border-2 ${s.bg} text-center`}>
                <p className="text-lg font-bold text-gray-900 mb-1">{s.range}</p>
                <p className={`text-xl font-black mb-2 ${s.color}`}>{s.label}</p>
                <p className="text-xs text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">O que dizem nossos usuários</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Ana Rodrigues', role: 'Green Card por casamento', text: 'O VisaCheck identificou uma inconsistência de datas que eu não havia percebido. Consegui corrigir antes de submeter e meu processo foi aprovado!', stars: 5 },
              { name: 'Carlos Menezes', role: 'H-1B Visa', text: 'A análise foi muito detalhada. O sistema me mostrou exatamente quais documentos estavam faltando e o que precisava ser corrigido.', stars: 5 },
              { name: 'Fernanda Lima', role: 'Green Card por casamento', text: 'Fiquei surpresa com a precisão da análise. Me deu muito mais confiança na hora de submeter o processo.', stars: 5 },
            ].map(t => (
              <Card key={t.name}>
                <CardContent className="p-6">
                  <div className="flex mb-3">
                    {Array.from({ length: t.stars }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 text-sm mb-4">"{t.text}"</p>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-4">Pronto para analisar seu processo?</h2>
          <p className="text-blue-200 text-lg mb-8">Comece agora gratuitamente. Sem cartão de crédito necessário.</p>
          <Link to="/auth/register">
            <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 shadow-xl px-10">
              Criar conta grátis
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-white">VisaCheck</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Lock className="h-3.5 w-3.5" />
              Esta plataforma fornece análises informativas. Não constitui consultoria jurídica.
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-800 text-center text-xs">
            &copy; {new Date().getFullYear()} VisaCheck. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  )
}
