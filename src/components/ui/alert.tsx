import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'

type AlertVariant = 'default' | 'destructive' | 'success' | 'warning'

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant
  icon?: ReactNode
}

const variantClasses: Record<AlertVariant, string> = {
  default: 'bg-blue-50 border-blue-200 text-blue-800',
  destructive: 'bg-red-50 border-red-200 text-red-800',
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
}

const defaultIcons: Record<AlertVariant, ReactNode> = {
  default: <Info className="h-4 w-4 shrink-0" />,
  destructive: <AlertCircle className="h-4 w-4 shrink-0" />,
  success: <CheckCircle2 className="h-4 w-4 shrink-0" />,
  warning: <AlertTriangle className="h-4 w-4 shrink-0" />,
}

export function Alert({ className, variant = 'default', icon, children, ...props }: AlertProps) {
  return (
    <div
      className={cn('flex gap-3 rounded-lg border p-4 text-sm', variantClasses[variant], className)}
      role="alert"
      {...props}
    >
      {icon ?? defaultIcons[variant]}
      <div className="flex-1">{children}</div>
    </div>
  )
}

export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('font-semibold mb-1', className)} {...props} />
}

export function AlertDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm opacity-90', className)} {...props} />
}
