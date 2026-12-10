export function Spinner({ className = '' }: { className?: string }) {
  return (
    <div
      className={`h-8 w-8 animate-spin rounded-full border-4 border-peach-200 border-t-peach-500 ${className}`}
      role="status"
      aria-label="Loading"
    />
  )
}

export function EmptyState({
  icon,
  title,
  message,
}: {
  icon: React.ReactNode
  title: string
  message: string
}) {
  return (
    <div className="card flex flex-col items-center gap-3 p-10 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-peach-100 text-peach-500">
        {icon}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-sm text-sm text-ink-soft">{message}</p>
    </div>
  )
}

export function StatCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode
  value: React.ReactNode
  label: string
}) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-peach-100 text-peach-500">
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold leading-tight">{value}</div>
        <div className="text-xs font-medium text-ink-soft">{label}</div>
      </div>
    </div>
  )
}

export function ScoreRing({ score }: { score: number }) {
  const color =
    score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#E88E75'
  return (
    <div
      className="relative grid h-20 w-20 place-items-center rounded-full"
      style={{
        background: `conic-gradient(${color} ${score * 3.6}deg, #FFE8DD 0deg)`,
      }}
    >
      <div className="grid h-16 w-16 place-items-center rounded-full bg-white">
        <span className="text-lg font-bold" style={{ color }}>
          {score}%
        </span>
      </div>
    </div>
  )
}
