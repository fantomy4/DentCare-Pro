import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useBooking } from '../../hooks/useBooking'
import { Stepper } from './Stepper'
import { StepService } from './StepService'
import { StepDoctor } from './StepDoctor'
import { StepSchedule } from './StepSchedule'
import { StepConfirm } from './StepConfirm'
import { SERVICES, DOCTORS } from '../../data/mockData'
import { formatDateDisplay } from '../../services/bookingService'
import type { BookingState, Service, Doctor } from '../../types'

export function BookingWizard() {
  const { state, selectService, selectDoctor, selectDate, selectTimeSlot, goToStep, reset } = useBooking()
  const [successId, setSuccessId] = useState<string | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    // Build initial state from navigation params before resetting
    const locState = location.state as { serviceId?: string; doctorId?: string } | null

    let initialStep: BookingState['step'] = 1
    let initialService: Service | null = null
    let initialDoctor: Doctor | null = null

    if (locState?.serviceId) {
      const svc = SERVICES.find(s => s.id === locState.serviceId)
      if (svc) { initialService = svc; initialStep = 2 }
    }

    if (locState?.doctorId) {
      const doc = DOCTORS.find(d => d.id === locState.doctorId)
      if (doc) { initialDoctor = doc; initialStep = 1 } // start at step 1 so user picks a service first
    }

    // Apply all at once — no separate goToStep calls that race with each other
    reset()
    setSuccessId(null)

    if (initialService) selectService(initialService)
    if (initialDoctor) selectDoctor(initialDoctor)

    // Only auto-advance if we have a service pre-selected
    if (initialStep > 1) {
      setTimeout(() => goToStep(initialStep), 0)
    }
  }, [location.key])

  if (successId) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-[#d5f5ef] rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">✓</div>
          <h3 className="font-display text-2xl font-semibold text-[#0d2b4e] mb-3">Appointment Confirmed!</h3>
          <p className="text-slate-500 mb-6">Your visit has been successfully scheduled. We'll send a confirmation to your email shortly.</p>
          {state.selectedService && state.selectedDoctor && state.selectedDate && state.selectedTimeSlot && (
            <div className="bg-[#d5f5ef] rounded-xl px-6 py-4 text-left text-sm mb-8 space-y-1.5">
              <div><span className="text-slate-500">Service:</span> <strong className="text-[#0d2b4e]">{state.selectedService.icon} {state.selectedService.title}</strong></div>
              <div><span className="text-slate-500">Doctor:</span> <strong className="text-[#0d2b4e]">{state.selectedDoctor.emoji} {state.selectedDoctor.name}</strong></div>
              <div><span className="text-slate-500">Date:</span> <strong className="text-[#0d2b4e]">{formatDateDisplay(state.selectedDate)}</strong></div>
              <div><span className="text-slate-500">Time:</span> <strong className="text-[#0d2b4e]">{state.selectedTimeSlot}</strong></div>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/')} className="bg-[#1abc9c] text-white font-medium px-7 py-2.5 rounded-full hover:bg-[#17a589] transition-all text-sm">Back to Home</button>
            <button onClick={() => navigate('/profile')} className="border border-slate-200 text-slate-600 font-medium px-7 py-2.5 rounded-full hover:bg-slate-50 transition-all text-sm">View My Visits</button>
          </div>
        </div>
      </div>
    )
  }

  // Safety fallback — if step 4 reached without all required data, go back to step 3
  const step4Ready =
    state.step === 4 &&
    state.selectedService !== null &&
    state.selectedDoctor !== null &&
    state.selectedDate !== null &&
    state.selectedTimeSlot !== null

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0d2b4e] mb-2">Book an Appointment</h2>
        <p className="text-slate-500 text-sm">Follow the steps below to schedule your visit</p>
      </div>

      <Stepper currentStep={state.step} />

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        {state.step === 1 && (
          <StepService
            selected={state.selectedService}
            onSelect={selectService}
            onNext={() => goToStep(2)}
          />
        )}

        {state.step === 2 && (
          <StepDoctor
            selected={state.selectedDoctor}
            onSelect={selectDoctor}
            onNext={() => goToStep(3)}
            onBack={() => goToStep(1)}
          />
        )}

        {state.step === 3 && state.selectedDoctor && (
          <StepSchedule
            doctor={state.selectedDoctor}
            selectedDate={state.selectedDate}
            selectedTimeSlot={state.selectedTimeSlot}
            onSelectDate={selectDate}
            onSelectSlot={selectTimeSlot}
            onNext={() => goToStep(4)}
            onBack={() => goToStep(2)}
          />
        )}

        {/* Step 3 safety: doctor not yet selected */}
        {state.step === 3 && !state.selectedDoctor && (
          <div className="text-center py-8 text-slate-400">
            <p className="mb-4">Please select a doctor first.</p>
            <button onClick={() => goToStep(2)} className="text-[#1abc9c] font-medium hover:underline">← Choose a doctor</button>
          </div>
        )}

        {/* Step 4: all data present */}
        {step4Ready && (
          <StepConfirm
            service={state.selectedService!}
            doctor={state.selectedDoctor!}
            date={state.selectedDate!}
            timeSlot={state.selectedTimeSlot!}
            onBack={() => goToStep(3)}
            onSuccess={setSuccessId}
          />
        )}

        {/* Step 4 safety: missing required data */}
        {state.step === 4 && !step4Ready && (
          <div className="text-center py-8 text-slate-400">
            <p className="mb-4">Some required information is missing.</p>
            <button onClick={() => goToStep(1)} className="bg-[#1abc9c] text-white font-medium px-6 py-2 rounded-full hover:bg-[#17a589] transition-all text-sm">
              Start over
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
