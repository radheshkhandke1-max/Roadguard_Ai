
import { ShieldCheck } from 'lucide-react'

function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
        <ShieldCheck size={25} strokeWidth={2.2} />
      </div>

      <div>
        <h2
          className={`text-lg font-bold tracking-tight ${
            light ? 'text-white' : 'text-slate-900'
          }`}
        >
          RoadGuard <span className="text-blue-500">AI</span>
        </h2>

        <p className={`text-[10px] font-medium tracking-widest ${
          light ? 'text-slate-300' : 'text-slate-500'
        }`}>
          SMART ROAD SAFETY
        </p>
      </div>
    </div>
  )
}

export default Logo
