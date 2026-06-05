import type { ReactNode } from 'react'

interface ContactSectionCardProps {
  title: string
  icon?: ReactNode
  children: ReactNode
  className?: string
}

export function ContactSectionCard({ title, icon, children, className = '' }: ContactSectionCardProps) {
  return (
    <section
      className={`bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden ${className}`}
    >
      <header className="flex items-center gap-2.5 px-4 py-3 border-b border-neutral-100 bg-white">
        {icon ? (
          <span className="flex items-center justify-center w-9 h-9 rounded-xl shrink-0 bg-neutral-100 text-[var(--store-primary)]">
            {icon}
          </span>
        ) : null}
        <h2 className="font-display text-base font-semibold text-neutral-900">{title}</h2>
      </header>
      <div className="px-4 py-4">{children}</div>
    </section>
  )
}
