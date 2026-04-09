import { isAdminEmail } from '../../lib/adminConfig'
import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '../../lib/authContext'
import {
  subscribeAllAppointments,
  updateAppointmentStatus,
  deleteAppointment,
  createAppointment,
} from '../../lib/appointmentsService'
import { DOCTORS, SERVICES } from '../../data/mockData'
import { generateTimeSlots, formatDateShort, getTodayString } from '../../services/bookingService'
import { StatusBadge } from '../../components/ui'
import type { Appointment, AppointmentStatus } from '../../types'


// ── Admin Booking Modal ───────────────────────────────────────────────────────
function BookingModal({ onClose }: { onClose: () => void }) {
  const [doctorId, setDoctorId] = useState('')
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [patientName, setPatientName] = useState('')
  const [patientEmail, setPatientEmail] = useState('')
  const [patientPhone, setPatientPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<AppointmentStatus>('confirmed')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const doctor = DOCTORS.find(d => d.id === doctorId)
  const allSlots = doctor
    ? generateTimeSlots(doctor.workingHours.start, doctor.workingHours.end, doctor.slotDurationMinutes)
    : []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!doctorId || !serviceId || !date || !timeSlot || !patientName || !patientEmail || !patientPhone) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await createAppointment({
        userId: 'admin',
        doctorId,
        serviceId,
        date,
        timeSlot,
        status,
        patientName,
        patientEmail,
        patientPhone,
        notes,
      })
      onClose()
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'SLOT_TAKEN') {
        setError('This slot is already booked. Choose another time.')
      } else {
        setError('Failed to create booking. Try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1abc9c] focus:ring-2 focus:ring-[#1abc9c]/20 transition-all bg-white'
  const labelCls = 'block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1'

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-display text-xl font-semibold text-[#0d2b4e]">New Appointment</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Patient info */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Patient Name *</label>
              <input className={inputCls} value={patientName} onChange={e => setPatientName(e.target.value)} placeholder="John Smith" />
            </div>
            <div>
              <label className={labelCls}>Phone *</label>
              <input className={inputCls} value={patientPhone} onChange={e => setPatientPhone(e.target.value)} placeholder="+1 555 0000" />
            </div>
          </div>

          <div>
            <label className={labelCls}>Email *</label>
            <input type="email" className={inputCls} value={patientEmail} onChange={e => setPatientEmail(e.target.value)} placeholder="patient@email.com" />
          </div>

          {/* Service & Doctor */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Service *</label>
              <select className={inputCls} value={serviceId} onChange={e => setServiceId(e.target.value)}>
                <option value="">Select service</option>
                {SERVICES.map(s => <option key={s.id} value={s.id}>{s.icon} {s.title} — ${s.price}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Doctor *</label>
              <select className={inputCls} value={doctorId} onChange={e => { setDoctorId(e.target.value); setTimeSlot('') }}>
                <option value="">Select doctor</option>
                {DOCTORS.map(d => <option key={d.id} value={d.id}>{d.emoji} {d.name}</option>)}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Date *</label>
              <input type="date" className={inputCls} value={date}
                min={getTodayString()}
                onChange={e => { setDate(e.target.value); setTimeSlot('') }} />
            </div>
            <div>
              <label className={labelCls}>Time Slot *</label>
              <select className={inputCls} value={timeSlot} onChange={e => setTimeSlot(e.target.value)} disabled={!doctorId}>
                <option value="">Select time</option>
                {allSlots.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className={labelCls}>Status</label>
            <select className={inputCls} value={status} onChange={e => setStatus(e.target.value as AppointmentStatus)}>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className={labelCls}>Notes (optional)</label>
            <input className={inputCls} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Allergies, special requirements..." />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-slate-200 text-slate-600 font-medium py-2.5 rounded-full hover:bg-slate-50 transition-all text-sm">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 bg-[#1abc9c] text-white font-medium py-2.5 rounded-full hover:bg-[#17a589] transition-all disabled:opacity-50 text-sm">
              {loading ? 'Saving...' : 'Create Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Admin Page ────────────────────────────────────────────────────────────────
export function AdminPage() {
  const { user, loading: authLoading } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [filterDoctor, setFilterDoctor] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [showBookingModal, setShowBookingModal] = useState(false)

  const isAdmin = user && isAdminEmail(user.email)

  useEffect(() => {
    if (authLoading) return
    if (!isAdmin) return
    const unsub = subscribeAllAppointments(appts => {
      setAppointments(appts)
      setLoading(false)
    })
    return unsub
  }, [isAdmin, authLoading])

  const allDates = useMemo(() => [...new Set(appointments.map(a => a.date))].sort(), [appointments])

  const filtered = useMemo(() => appointments
    .filter(a => !filterDoctor || a.doctorId === filterDoctor)
    .filter(a => !filterDate || a.date === filterDate)
    .filter(a => !filterStatus || a.status === filterStatus),
    [appointments, filterDoctor, filterDate, filterStatus])

  const stats = useMemo(() => ({
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
  }), [appointments])

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id)
    try { await updateAppointmentStatus(id, status) } finally { setUpdatingId(null) }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Permanently delete this appointment?')) return
    setUpdatingId(id)
    try { await deleteAppointment(id) } finally { setUpdatingId(null) }
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#1abc9c] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-20 px-4">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="font-display text-2xl font-semibold text-[#0d2b4e] mb-2">Admin access required</h2>
        <p className="text-slate-500">Please sign in with an admin account.</p>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="text-center py-20 px-4">
        <div className="text-5xl mb-4">🚫</div>
        <h2 className="font-display text-2xl font-semibold text-[#0d2b4e] mb-2">Access denied</h2>
        <p className="text-slate-500 text-sm">Your account does not have admin privileges.</p>
        <p className="text-slate-400 text-xs mt-2">Logged in as: {user.email}</p>
        <p className="text-slate-400 text-xs mt-1">Add your email to ADMIN_EMAILS in AdminPage.tsx</p>
      </div>
    )
  }

  const sel = 'bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1abc9c] cursor-pointer'

  return (
    <>
      {showBookingModal && <BookingModal onClose={() => setShowBookingModal(false)} />}

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#0d2b4e] mb-1">Admin Panel</h1>
            <p className="text-slate-500">Real-time clinic appointment management</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-[#0e7a6e] bg-[#d5f5ef] px-4 py-2 rounded-full">
              <span className="w-2 h-2 bg-[#1abc9c] rounded-full animate-pulse" />
              Live updates
            </div>
            <button onClick={() => setShowBookingModal(true)}
              className="bg-[#0d2b4e] text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-[#1a5276] transition-all">
              + New Appointment
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, color: '#0d2b4e' },
            { label: 'Pending', value: stats.pending, color: '#d97706' },
            { label: 'Confirmed', value: stats.confirmed, color: '#059669' },
            { label: 'Cancelled', value: stats.cancelled, color: '#dc2626' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="font-display text-3xl font-semibold" style={{ color }}>{value}</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center mb-5">
          <span className="text-sm font-medium text-slate-500">Filter:</span>
          <select className={sel} value={filterDoctor} onChange={e => setFilterDoctor(e.target.value)}>
            <option value="">All Doctors</option>
            {DOCTORS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <select className={sel} value={filterDate} onChange={e => setFilterDate(e.target.value)}>
            <option value="">All Dates</option>
            {allDates.map(d => <option key={d} value={d}>{formatDateShort(d)}</option>)}
          </select>
          <select className={sel} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {(filterDoctor || filterDate || filterStatus) && (
            <button onClick={() => { setFilterDoctor(''); setFilterDate(''); setFilterStatus('') }}
              className="text-sm text-[#1abc9c] hover:underline">Clear</button>
          )}
          <span className="ml-auto text-xs text-slate-400">{filtered.length} records</span>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400">
            <div className="w-8 h-8 border-2 border-[#1abc9c] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading appointments...
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {['Patient', 'Doctor', 'Service', 'Date & Time', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-slate-400">No appointments match the filters.</td></tr>
                  ) : filtered.map(appt => {
                    const doctor = DOCTORS.find(d => d.id === appt.doctorId)
                    const service = SERVICES.find(s => s.id === appt.serviceId)
                    const busy = updatingId === appt.id
                    return (
                      <tr key={appt.id} className={`border-b border-slate-100 last:border-0 transition-colors ${busy ? 'opacity-50' : 'hover:bg-slate-50/50'}`}>
                        <td className="px-5 py-4">
                          <div className="font-medium text-[#0d2b4e] text-sm">{appt.patientName}</div>
                          <div className="text-xs text-slate-400">{appt.patientEmail}</div>
                          <div className="text-xs text-slate-400">{appt.patientPhone}</div>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-700 whitespace-nowrap">{doctor?.emoji} {doctor?.name}</td>
                        <td className="px-5 py-4 text-sm text-slate-700 whitespace-nowrap">{service?.icon} {service?.title}</td>
                        <td className="px-5 py-4">
                          <div className="font-medium text-[#0d2b4e] text-sm whitespace-nowrap">{formatDateShort(appt.date)}</div>
                          <div className="text-[#1abc9c] text-xs font-medium mt-0.5">{appt.timeSlot}</div>
                        </td>
                        <td className="px-5 py-4">
                          <select value={appt.status} disabled={busy}
                            onChange={e => handleStatusChange(appt.id, e.target.value as AppointmentStatus)}
                            className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 cursor-pointer outline-none focus:border-[#1abc9c] disabled:opacity-50">
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <StatusBadge status={appt.status} />
                            <button onClick={() => handleDelete(appt.id)} disabled={busy}
                              className="text-xs text-slate-400 hover:text-red-500 transition-colors px-1 disabled:opacity-40" title="Delete">
                              🗑
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden flex flex-col gap-3">
              {filtered.length === 0 ? (
                <div className="text-center py-12 text-slate-400">No appointments match the filters.</div>
              ) : filtered.map(appt => {
                const doctor = DOCTORS.find(d => d.id === appt.doctorId)
                const service = SERVICES.find(s => s.id === appt.serviceId)
                const busy = updatingId === appt.id
                return (
                  <div key={appt.id} className={`bg-white border border-slate-200 rounded-xl p-4 transition-opacity ${busy ? 'opacity-50' : ''}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="font-medium text-[#0d2b4e] text-sm">{appt.patientName}</div>
                        <div className="text-xs text-slate-400">{appt.patientEmail}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={appt.status} />
                        <button onClick={() => handleDelete(appt.id)} disabled={busy}
                          className="text-slate-400 hover:text-red-500 transition-colors disabled:opacity-40">🗑</button>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500 space-y-1 mb-3">
                      <div>{doctor?.emoji} {doctor?.name}</div>
                      <div>{service?.icon} {service?.title}</div>
                      <div>📅 {formatDateShort(appt.date)} at {appt.timeSlot}</div>
                    </div>
                    <select value={appt.status} disabled={busy}
                      onChange={e => handleStatusChange(appt.id, e.target.value as AppointmentStatus)}
                      className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white cursor-pointer outline-none disabled:opacity-50">
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </>
  )
}
