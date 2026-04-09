import { useState, useCallback } from 'react'
import type { BookingState, Service, Doctor } from '../types'

export function useBooking() {
  const [state, setState] = useState<BookingState>({
    step: 1, selectedService: null, selectedDoctor: null, selectedDate: null, selectedTimeSlot: null,
  })

  const selectService = useCallback((service: Service) => setState(s => ({ ...s, selectedService: service })), [])
  const selectDoctor = useCallback((doctor: Doctor) => setState(s => ({ ...s, selectedDoctor: doctor, selectedTimeSlot: null })), [])
  const selectDate = useCallback((date: string) => setState(s => ({ ...s, selectedDate: date, selectedTimeSlot: null })), [])
  const selectTimeSlot = useCallback((slot: string) => setState(s => ({ ...s, selectedTimeSlot: slot })), [])
  const goToStep = useCallback((step: BookingState['step']) => setState(s => ({ ...s, step })), [])
  const reset = useCallback(() => setState({ step: 1, selectedService: null, selectedDoctor: null, selectedDate: null, selectedTimeSlot: null }), [])

  const canProceed: Record<number, boolean> = {
    1: !!state.selectedService,
    2: !!state.selectedDoctor,
    3: !!state.selectedDate && !!state.selectedTimeSlot,
    4: true,
  }

  return { state, selectService, selectDoctor, selectDate, selectTimeSlot, goToStep, reset, canProceed }
}
