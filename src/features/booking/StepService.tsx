import { SERVICES } from '../../data/mockData'
import type { Service } from '../../types'
import { Button } from '../../components/ui'
import { useNavigate } from 'react-router-dom'

interface Props { selected: Service | null; onSelect: (s: Service) => void; onNext: () => void }

export function StepService({ selected, onSelect, onNext }: Props) {
  const navigate = useNavigate()
  return (
    <div>
      <p className="font-medium text-[#0d2b4e] mb-5">Select a service</p>
      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        {SERVICES.map(s => (
          <div key={s.id} onClick={() => onSelect(s)}
            className={`border-2 rounded-xl p-5 cursor-pointer transition-all flex gap-4 items-start ${selected?.id === s.id ? 'border-[#1abc9c] bg-[#d5f5ef]' : 'border-slate-200 bg-white hover:border-[#76d7c4]'}`}>
            <span className="text-2xl mt-0.5">{s.icon}</span>
            <div>
              <div className="font-medium text-[#0d2b4e] text-sm mb-0.5">{s.title}</div>
              <div className="text-xs text-slate-500 mb-2">{s.description}</div>
              <div className="flex gap-2 items-center">
                <span className="text-[#1abc9c] font-semibold text-sm">${s.price}</span>
                <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{s.durationMinutes} min</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between pt-5 border-t border-slate-100">
        <Button variant="outline" onClick={() => navigate('/')}>← Back to home</Button>
        <Button variant="secondary" disabled={!selected} onClick={onNext}>Continue →</Button>
      </div>
    </div>
  )
}
