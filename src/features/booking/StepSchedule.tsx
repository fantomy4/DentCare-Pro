import { useState, useEffect } from 'react'
import type { Doctor } from '../../types'
import { Button } from '../../components/ui'
import { generateTimeSlots, toDateString } from '../../services/bookingService'
import { getBookedSlots } from '../../lib/appointmentsService'

interface Props {
  doctor: Doctor
  selectedDate: string | null
  selectedTimeSlot: string | null
  onSelectDate: (date: string) => void
  onSelectSlot: (slot: string) => void
  onNext: () => void
  onBack: () => void
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DOWS = ['Su','Mo','Tu','We','Th','Fr','Sa']

export function StepSchedule({ doctor, selectedDate, selectedTimeSlot, onSelectDate, onSelectSlot, onNext, onBack }: Props) {
  const [calDate, setCalDate] = useState(new Date())
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set())
  const [loadingSlots, setLoadingSlots] = useState(false)
  const today = new Date(); today.setHours(0,0,0,0)

  const year = calDate.getFullYear()
  const month = calDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  useEffect(() => {
    if (!selectedDate) return
    setLoadingSlots(true)
    getBookedSlots(doctor.id, selectedDate)
      .then(slots => setBookedSlots(new Set(slots)))
      .finally(() => setLoadingSlots(false))
  }, [selectedDate, doctor.id])

  const handleDayClick = (day: number) => {
    const d = new Date(year, month, day)
    if (d < today || d.getDay() === 0) return
    onSelectDate(toDateString(d))
  }

  const allSlots = generateTimeSlots(doctor.workingHours.start, doctor.workingHours.end, doctor.slotDurationMinutes)

  return (
    <div>
      <p className="font-medium text-[#0d2b4e] mb-5">Pick a date and time</p>
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-5">
        <div className="flex items-center justify-between mb-5">
          <button onClick={() => { const d = new Date(calDate); d.setMonth(d.getMonth()-1); setCalDate(d) }}
            className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-500">‹</button>
          <span className="font-medium text-[#0d2b4e] text-sm">{MONTHS[month]} {year}</span>
          <button onClick={() => { const d = new Date(calDate); d.setMonth(d.getMonth()+1); setCalDate(d) }}
            className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-500">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {DOWS.map(d => <div key={d} className="text-center text-[10px] font-semibold text-slate-400 uppercase py-1">{d}</div>)}
          {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const date = new Date(year, month, day)
            const ds = toDateString(date)
            const isPast = date < today
            const isSun = date.getDay() === 0
            const isSelected = selectedDate === ds
            const isToday = ds === toDateString(today)
            const disabled = isPast || isSun
            return (
              <button key={day} onClick={() => !disabled && handleDayClick(day)} disabled={disabled}
                className={`aspect-square flex items-center justify-center rounded-lg text-sm transition-all
                  ${isSelected ? 'bg-[#1abc9c] text-white font-semibold' : ''}
                  ${isToday && !isSelected ? 'border-2 border-[#1abc9c] text-[#1abc9c] font-semibold' : ''}
                  ${!isSelected && !isToday && !disabled ? 'hover:bg-slate-100 text-slate-700' : ''}
                  ${disabled ? 'opacity-25 cursor-not-allowed' : 'cursor-pointer'}`}>
                {day}
              </button>
            )
          })}
        </div>
      </div>
      {selectedDate ? (
        <div>
          <p className="font-medium text-[#0d2b4e] mb-3 text-sm">Available times</p>
          <div className="flex gap-4 text-xs text-slate-500 mb-3">
            <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-[#1abc9c] mr-1.5 align-middle" />Available</span>
            <span><span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-200 mr-1.5 align-middle" />Booked</span>
          </div>
          {loadingSlots ? (
            <div className="text-center py-6 text-slate-400 text-sm">Loading slots...</div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-5">
              {allSlots.map(time => {
                const isBooked = bookedSlots.has(time)
                const isSelected = selectedTimeSlot === time
                return (
                  <button key={time} onClick={() => !isBooked && onSelectSlot(time)} disabled={isBooked}
                    className={`py-2.5 px-2 rounded-lg text-sm font-medium border transition-all text-center
                      ${isSelected ? 'bg-[#1abc9c] text-white border-[#1abc9c]' : ''}
                      ${!isSelected && !isBooked ? 'border-slate-200 text-slate-700 hover:border-[#1abc9c] hover:text-[#1abc9c] hover:bg-[#d5f5ef]' : ''}
                      ${isBooked ? 'border-slate-100 bg-slate-100 text-slate-300 cursor-not-allowed line-through' : ''}`}>
                    {time}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <p className="text-slate-400 text-sm text-center py-6">Select a date to see available times</p>
      )}
      <div className="flex justify-between pt-5 border-t border-slate-100">
        <Button variant="outline" onClick={onBack}>Back</Button>
        <Button variant="secondary" disabled={!selectedDate || !selectedTimeSlot} onClick={onNext}>Continue</Button>
      </div>
    </div>
  )
}
