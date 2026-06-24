export default function LoadingSkeleton({ className = '', lines = 3, card = false }) {
  if (card) {
    return (
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl shimmer bg-bg-elevated" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/4 shimmer bg-bg-elevated rounded-full" />
            <div className="h-2 w-1/2 shimmer bg-bg-elevated rounded-full" />
          </div>
        </div>
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className={`h-2.5 shimmer bg-bg-elevated rounded-full ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
        ))}
      </div>
    )
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`h-3 shimmer bg-bg-elevated rounded-full ${
            i % 3 === 2 ? 'w-2/3' : i % 2 === 0 ? 'w-full' : 'w-5/6'
          }`}
        />
      ))}
    </div>
  )
}
