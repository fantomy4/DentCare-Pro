import type { ReactNode, ButtonHTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline'
  children: ReactNode
}

export function Button({ variant = 'primary', className, children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 text-sm px-5 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed',
        variant === 'primary' && 'bg-[#1abc9c] text-white hover:bg-[#17a589] hover:-translate-y-0.5',
        variant === 'secondary' && 'bg-[#0d2b4e] text-white hover:bg-[#1a5276] hover:-translate-y-0.5',
        variant === 'outline' && 'bg-transparent border border-slate-200 text-slate-600 hover:bg-slate-50',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function StatusBadge({ status }: { status: 'pending' | 'confirmed' | 'cancelled' }) {
  return (
    <span className={clsx(
      'inline-block text-xs font-medium px-3 py-1 rounded-full',
      status === 'pending' && 'bg-amber-100 text-amber-800',
      status === 'confirmed' && 'bg-emerald-100 text-emerald-800',
      status === 'cancelled' && 'bg-red-100 text-red-700',
    )}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

export function SectionTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block bg-[#d5f5ef] text-[#0e7a6e] text-xs font-semibold tracking-wider uppercase px-4 py-1.5 rounded-full mb-3">
      {children}
    </span>
  )
}
