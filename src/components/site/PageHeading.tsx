import { wordmarkClass } from '@/lib/text'

export function PageHeading({ children }: { children: React.ReactNode }) {
  return (
    <section className="wrap pt-24 pb-14">
      <h1 className={`h1 ${wordmarkClass(children)}`}>{children}</h1>
    </section>
  )
}

export const Mono = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={`mono ${className ?? ''}`}>{children}</span>
)
