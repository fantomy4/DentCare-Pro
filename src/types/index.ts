export interface Doctor {
  id: string
  name: string
  specialization: string
  emoji: string
  bio: string
  workingHours: { start: string; end: string }
  slotDurationMinutes: number
}

export interface Service {
  id: string
  title: string
  description: string
  price: number
  durationMinutes: number
  icon: string
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Appointment {
  id: string
  userId: string
  doctorId: string
  serviceId: string
  date: string
  timeSlot: string
  status: AppointmentStatus
  createdAt: string
  patientName: string
  patientEmail: string
  patientPhone: string
  notes?: string
}

export interface BookingState {
  step: 1 | 2 | 3 | 4
  selectedService: Service | null
  selectedDoctor: Doctor | null
  selectedDate: string | null
  selectedTimeSlot: string | null
}
