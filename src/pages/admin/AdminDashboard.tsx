import { Users, FileText, TrendingUp, AlertTriangle, Heart, Briefcase, CheckCircle2, Clock } from 'lucide-react'
import { mockCases, mockUsers } from '@/lib/mock-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// Badge imported for future use
import { Progress } from '@/components/ui/progress'
import { getScoreLabel, getScoreColor, formatDate } from '@/lib/utils'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend
} from 'recharts'

const scoreRanges = [
  { label: '0–39 Fraco', count: mockCases.filter(c => (c.score ?? 0) < 40).length, color: '#ef4444' },
  { label: '40–59 Regular', count: mockCases.filter(c => (c.score ?? 0) >= 40 && (c.score ?? 0) < 60).length, color: '#f59e0b' },
  { label: '60–79 Bom', count: mockCases.filter(c => (c.score ?? 0) >= 60 && (c.score ?? 0) < 80).length, color: '#3b82f6' },
  { label: '80–100 Forte', count: mockCases.filter(c => (c.score ?? 0) >= 80).length, color: '#10b981' },
]

const caseTypeData = [
  { name: 'Casamento', value: mockCases.filter(c => c.type === 'marriage').length, color: '#ec4899' },
  { name: 'Trabalho', value: mockCases.filter(c => c.type === 'work_visa').length, color: '#3b82f6' },
]

const monthlyData = [
  { month: 'Jan', analyses: 3 },
  { month: 'Fev', analyses: 7 },
  { month: 'Mar', analyses: 12 },
  { month: 'Abr', analyses: 9 },
  { month: 'Mai', analyses: 15 },
  { month: 'Jun', analyses: 11 },
]

export function AdminDashboard() {
  const completedCases = mockCases.filter(c => c.score !== undefined)
  const avgScore = completedCases.length
    ? Math.round(completedCases.reduce((a, c) => a + (c.score ?? 0), 0) / completedCases.length)
    : 0
  const totalIssues = mockCases.reduce((a, c) => a + (c.issues?.length ?? 0), 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Administrativo</h1>
        <p className="text-gray-500 mt-1">Visão geral da plataforma VisaCheck</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: <Users className="h-5 w-5 text-blue-600" />, bg: 'bg-blue-50', label: 'Usuários', value: mockUsers.filter(u => u.role === 'user').length.toString() },
          { icon: <FileText className="h-5 w-5 text-purple-600" />, bg: 'bg-purple-50', label: 'Análises', value: mockCases.length.toString() },
          { icon: <TrendingUp className="h-5 w-5 text-emerald-600" />, bg: 'bg-emerald-50', label: 'Score Médio', value: `${avgScore}` },
          { icon: <AlertTriangle className="h-5 w-5 text-amber-600" />, bg: 'bg-amber-50', label: 'Pendências', value: totalIssues.toString() },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center shrink-0`}>{s.icon}</div>
                <div>
                  <p className="text-sm text-gray-500">{s.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Análises por mês</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="analyses" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie chart */}
        <Card>
          <CardHeader><CardTitle>Tipo de processo</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={caseTypeData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {caseTypeData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score distribution */}
        <Card>
          <CardHeader><CardTitle>Distribuição de scores</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {scoreRanges.map(r => (
              <div key={r.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{r.label}</span>
                  <span className="font-semibold">{r.count} análise(s)</span>
                </div>
                <Progress value={mockCases.length > 0 ? (r.count / mockCases.length) * 100 : 0} color={r.color} />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent cases */}
        <Card>
          <CardHeader><CardTitle>Análises recentes</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {mockCases.slice(0, 4).map(c => {
              const score = c.score
              const user = mockUsers.find(u => u.id === c.user_id)
              return (
                <div key={c.id} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${c.type === 'marriage' ? 'bg-pink-100' : 'bg-blue-100'}`}>
                    {c.type === 'marriage' ? <Heart className="h-4 w-4 text-pink-600" /> : <Briefcase className="h-4 w-4 text-blue-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{user?.full_name ?? '—'}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />{formatDate(c.created_at)}
                    </p>
                  </div>
                  {score !== undefined && (
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold" style={{ color: getScoreColor(score) }}>{score}</p>
                      <p className={`text-xs ${getScoreLabel(score).color}`}>{getScoreLabel(score).label}</p>
                    </div>
                  )}
                  {c.status === 'completed' && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
