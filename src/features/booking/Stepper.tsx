const STEPS = ['Service', 'Doctor', 'Schedule', 'Confirm']

export function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center mb-10">
      {STEPS.map((label, i) => {
        const n = i + 1
        const isDone = n < currentStep
        const isActive = n === currentStep
        return (
          <div key={n} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${isDone ? 'bg-[#1abc9c] text-white' : isActive ? 'bg-[#0d2b4e] text-white ring-4 ring-[#d5f5ef]' : 'bg-slate-200 text-slate-400'}`}>
                {isDone ? '✓' : n}
              </div>
              <span className={`text-[10px] font-semibold tracking-wider uppercase ${isActive ? 'text-[#0d2b4e]' : 'text-slate-400'}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-12 sm:w-16 h-0.5 mb-5 mx-1 transition-colors duration-500 ${isDone ? 'bg-[#1abc9c]' : 'bg-slate-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
