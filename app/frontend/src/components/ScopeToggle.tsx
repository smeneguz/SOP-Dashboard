export default function ScopeToggle({
  scope, onChange
}: { scope: 'absolute'|'per_head'; onChange: (s:'absolute'|'per_head')=>void }) {
  return (
    <div className="inline-flex rounded-xl overflow-hidden border border-zinc-700">
      <button
        className={`px-4 py-2 ${scope==='absolute'?'bg-zinc-700 text-white':'bg-zinc-900 text-zinc-300'}`}
        onClick={()=>onChange('absolute')}
      >Assoluto</button>
      <button
        className={`px-4 py-2 ${scope==='per_head'?'bg-zinc-700 text-white':'bg-zinc-900 text-zinc-300'}`}
        onClick={()=>onChange('per_head')}
      >Per capo</button>
    </div>
  )
}
