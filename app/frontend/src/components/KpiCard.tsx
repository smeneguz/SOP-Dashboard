export default function KpiCard({
  title, 
  value, 
  subtitle, 
  className = ""
}: {
  title: string; 
  value: string; 
  subtitle?: string;
  className?: string;
}) {
  const defaultClasses = "rounded-2xl p-8 bg-gradient-to-br from-zinc-800 to-zinc-900 shadow-xl border border-zinc-700 text-white"
  const finalClasses = className ? `rounded-2xl p-8 shadow-xl border text-white ${className}` : defaultClasses
  
  return (
    <div className={finalClasses}>
      <div className="text-zinc-200 text-lg font-medium">{title}</div>
      <div className="text-4xl font-bold leading-tight mt-2 bg-gradient-to-r from-white to-zinc-200 bg-clip-text text-transparent">
        {value}
      </div>
      {subtitle && <div className="text-zinc-300 text-base mt-3">{subtitle}</div>}
    </div>
  )
}
