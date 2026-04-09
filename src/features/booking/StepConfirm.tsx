import { useState } from 'react'
import type { Service, Doctor } from '../../types'
import { Button } from '../../components/ui'
import { formatDateDisplay } from '../../services/bookingService'
import { createAppointment } from '../../lib/appointmentsService'
import { useAuth } from '../../lib/authContext'

interface Props {
  service: Service
  doctor: Doctor
  date: string
  timeSlot: string
  onBack: () => void
  onSuccess: (id: string) => void
}

interface FieldProps {
  label: string
  type?: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  error?: string
  required?: boolean
}

// Defined OUTSIDE StepConfirm — prevents remount on every keystroke (focus bug fix)
function FormField({ label, type = 'text', placeholder, value, onChange, error, required }: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className={`w-full border rounded-lg px-4 py-2.5 text-sm outline-none transition-all ${
          error ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-[#1abc9c] focus:ring-2 focus:ring-[#1abc9c]/20'
        }`}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

export function StepConfirm({ service, doctor, date, timeSlot, onBack, onSuccess }: Props) {
  const { user } = useAuth()
  const [name, setName] = useState(user?.displayName ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [slotError, setSlotError] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Required'
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) e.email = 'Valid email required'
    if (!phone.trim()) e.phone = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)
    setSlotError(false)
    try {
      const id = await createAppointment({
        userId: user?.uid ?? 'guest',
        doctorId: doctor.id,
        serviceId: service.id,
        date,
        timeSlot,
        status: 'pending',
        patientName: name,
        patientEmail: email,
        patientPhone: phone,
        notes,
      })
      onSuccess(id)
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'SLOT_TAKEN') setSlotError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <p className="font-medium text-[#0d2b4e] mb-5">Confirm your booking</p>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-6">
        {[
          { label: 'Service', value: `${service.icon} ${service.title}` },
          { label: 'Doctor', value: `${doctor.emoji} ${doctor.name}` },
          { label: 'Date', value: formatDateDisplay(date) },
          { label: 'Time', value: timeSlot },
          { label: 'Duration', value: `${service.durationMinutes} min` },
          { label: 'Price', value: `$${service.price}`, highlight: true },
        ].map(({ label, value, highlight }) => (
          <div key={label} className="flex justify-between px-5 py-3.5 border-b border-slate-100 last:border-0 text-sm">
            <span className="text-slate-500">{label}</span>
            <span className={`font-medium ${highlight ? 'text-[#1abc9c]' : 'text-[#0d2b4e]'}`}>{value}</span>
          </div>
        ))}
      </div>

      {slotError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-5">
          This slot was just taken. Please go back and choose another time.
        </div>
      )}

      <div className="grid gap-4 mb-6">
        <FormField label="Full Name" placeholder="John Smith" value={name} onChange={setName} error={errors.name} required />
        <FormField label="Email Address" type="email" placeholder="john@example.com" value={email} onChange={setEmail} error={errors.email} required />
        <FormField label="Phone Number" type="tel" placeholder="+1 555 000 0000" value={phone} onChange={setPhone} error={errors.phone} required />
        <FormField label="Additional Notes (optional)" placeholder="Allergies, concerns..." value={notes} onChange={setNotes} />
      </div>

      <div className="flex justify-between pt-5 border-t border-slate-100">
        <Button variant="outline" onClick={onBack} disabled={loading}>Back</Button>
        <button onClick={handleSubmit} disabled={loading}
          className="bg-[#1abc9c] text-white font-medium px-8 py-2.5 rounded-full hover:bg-[#17a589] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm">
          {loading ? 'Saving...' : 'Confirm Booking'}
        </button>
      </div>
    </div>
  )
}
