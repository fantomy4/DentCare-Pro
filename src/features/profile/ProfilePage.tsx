import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/authContext'
import { subscribeUserAppointments, cancelAppointment, deleteAppointment } from '../../lib/appointmentsService'
import { DOCTORS, SERVICES } from '../../data/mockData'
import { StatusBadge } from '../../components/ui'
import { getTodayString } from '../../services/bookingService'
import type { Appointment } from '../../types'

function AppointmentCard({ appt, canCancel }: { appt: Appointment; canCancel: boolean }) {
  const doctor = DOCTORS.find(d => d.id === appt.doctorId)
  const service = SERVICES.find(s => s.id === appt.serviceId)
  const [y, m, d] = appt.date.split('-').map(Number)
  const dateObj = new Date(y, m - 1, d)
  const [busy, setBusy] = useState(false)

  const handleCancel = async () => {
    if (!window.confirm('Cancel this appointment?')) return
    setBusy(true)
    try { await cancelAppointment(appt.id) } finally { setBusy(false) }
  }

  const handleDelete = async () => {
    if (!window.confirm('Permanently delete this record?')) return
    setBusy(true)
    try { await deleteAppointment(appt.id) } finally { setBusy(false) }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center gap-4 hover:shadow-md transition-all">
      <div className="bg-[#0d2b4e] text-white rounded-xl px-4 py-3 text-center min-w-[56px] flex-shrink-0">
        <div className="text-xl font-bold leading-none">{dateObj.getDate()}</div>
        <div className="text-[10px] uppercase tracking-wider opacity-60 mt-1">
          {dateObj.toLocaleDateString('en-US', { month: 'short' })}
        </div>
      </div>

      <div className="flex-1 min-w-[160px]">
        <div className="font-medium text-[#0d2b4e] text-sm">{service?.icon} {service?.title}</div>
        <div className="text-slate-500 text-xs mt-0.5">{doctor?.emoji} {doctor?.name} · {doctor?.specialization}</div>
        <div className="text-[#1abc9c] text-xs font-medium mt-1">🕐 {appt.timeSlot}</div>
        {appt.notes && <div className="text-slate-400 text-xs mt-1 italic">"{appt.notes}"</div>}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
        <StatusBadge status={appt.status} />
        {canCancel && appt.status !== 'cancelled' && (
          <button onClick={handleCancel} disabled={busy}
            className="text-xs font-medium text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 transition-all disabled:opacity-40">
            {busy ? '...' : 'Cancel'}
          </button>
        )}
        {appt.status === 'cancelled' && (
          <button onClick={handleDelete} disabled={busy}
            className="text-xs font-medium text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:border-red-300 hover:text-red-500 hover:bg-red-50 transition-all disabled:opacity-40">
            {busy ? '...' : 'Delete'}
          </button>
        )}
      </div>
    </div>
  )
}

export function ProfilePage() {
  const { user, loading: authLoading, logout } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [apptLoading, setApptLoading] = useState(true)
  const today = getTodayString()

  useEffect(() => {
    if (authLoading) return   // wait for Firebase auth to restore session
    if (!user) { setApptLoading(false); return }

    setApptLoading(true)
    const unsub = subscribeUserAppointments(user.uid, appts => {
      setAppointments(appts)
      setApptLoading(false)
    })
    return unsub
  }, [user, authLoading])

  // Show spinner while Firebase restores auth session on page reload
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-slate-400">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#1abc9c] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-20 px-4">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="font-display text-2xl font-semibold text-[#0d2b4e] mb-3">Sign in to view your visits</h2>
        <button onClick={() => navigate('/auth')}
          className="bg-[#1abc9c] text-white font-medium px-7 py-2.5 rounded-full hover:bg-[#17a589] transition-all">
          Sign In
        </button>
      </div>
    )
  }

  const upcoming = appointments
    .filter(a => a.date >= today && a.status !== 'cancelled')
    .sort((a, b) => a.date.localeCompare(b.date))
  const past = appointments
    .filter(a => a.date < today || a.status === 'cancelled')
    .sort((a, b) => b.date.localeCompare(a.date))
  const shown = tab === 'upcoming' ? upcoming : past

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Profile header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center gap-5 mb-8">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1abc9c] to-[#1a5276] flex items-center justify-center text-2xl text-white font-semibold flex-shrink-0">
          {user.displayName?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? 'U'}
        </div>
        <div>
          <div className="font-display text-xl font-semibold text-[#0d2b4e]">{user.displayName ?? 'Patient'}</div>
          <div className="text-slate-400 text-sm">{user.email}</div>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <div className="hidden sm:flex gap-4 text-center">
            <div>
              <div className="font-display text-2xl font-semibold text-[#0d2b4e]">{upcoming.length}</div>
              <div className="text-xs text-slate-400">Upcoming</div>
            </div>
            <div className="w-px bg-slate-200" />
            <div>
              <div className="font-display text-2xl font-semibold text-[#0d2b4e]">{past.length}</div>
              <div className="text-xs text-slate-400">Past</div>
            </div>
          </div>
          <button onClick={logout}
            className="text-xs font-medium text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-all">
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit mb-6">
        {(['upcoming', 'past'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === t ? 'bg-white text-[#0d2b4e] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {t === 'upcoming' ? `Upcoming (${upcoming.length})` : `Past & Cancelled (${past.length})`}
          </button>
        ))}
      </div>

      {/* List */}
      {apptLoading ? (
        <div className="text-center py-16 text-slate-400">
          <div className="w-8 h-8 border-2 border-[#1abc9c] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading your appointments...
        </div>
      ) : shown.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-4">📅</div>
          <p className="font-medium text-slate-500">No {tab} appointments</p>
          {tab === 'upcoming' && (
            <button onClick={() => navigate('/book')}
              className="mt-4 bg-[#1abc9c] text-white font-medium px-6 py-2.5 rounded-full hover:bg-[#17a589] transition-all text-sm">
              Book an Appointment
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {shown.map(appt => (
            <AppointmentCard key={appt.id} appt={appt} canCancel={tab === 'upcoming'} />
          ))}
        </div>
      )}
    </div>
  )
}
