import { DOCTORS } from '../../data/mockData'
import type { Doctor } from '../../types'
import { Button } from '../../components/ui'

interface Props { selected: Doctor | null; onSelect: (d: Doctor) => void; onNext: () => void; onBack: () => void }

export function StepDoctor({ selected, onSelect, onNext, onBack }: Props) {
  return (
    <div>
      <p className="font-medium text-[#0d2b4e] mb-5">Choose your doctor</p>
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        {DOCTORS.map(d => (
          <div key={d.id} onClick={() => onSelect(d)}
            className={`border-2 rounded-xl p-5 cursor-pointer transition-all flex gap-4 items-center ${selected?.id === d.id ? 'border-[#1abc9c] bg-[#d5f5ef]' : 'border-slate-200 bg-white hover:border-[#76d7c4]'}`}>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1abc9c] to-[#1a5276] flex items-center justify-center text-2xl flex-shrink-0">{d.emoji}</div>
            <div>
              <div className="font-medium text-[#0d2b4e] text-sm">{d.name}</div>
              <div className="text-xs text-[#1abc9c] font-medium mb-1">{d.specialization}</div>
              <div className="text-xs text-slate-500 line-clamp-2">{d.bio}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between pt-5 border-t border-slate-100">
        <Button variant="outline" onClick={onBack}>← Back</Button>
        <Button variant="secondary" disabled={!selected} onClick={onNext}>Continue →</Button>
      </div>
    </div>
  )
}
