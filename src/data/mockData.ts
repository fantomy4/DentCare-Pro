import type { Doctor, Service, Appointment } from '../types'

export const DOCTORS: Doctor[] = [
  { id: 'd1', name: 'Dr. Emily Carter', specialization: 'General Dentist', emoji: '👩‍⚕️', bio: '12+ years of experience in preventive and restorative dentistry.', workingHours: { start: '09:00', end: '17:00' }, slotDurationMinutes: 30 },
  { id: 'd2', name: 'Dr. James Wilson', specialization: 'Orthodontist', emoji: '👨‍⚕️', bio: 'Specialist in braces, Invisalign, and teeth alignment.', workingHours: { start: '10:00', end: '18:00' }, slotDurationMinutes: 45 },
  { id: 'd3', name: 'Dr. Sofia Patel', specialization: 'Cosmetic Dentist', emoji: '👩‍⚕️', bio: 'Expert in veneers, whitening, and smile makeovers.', workingHours: { start: '08:00', end: '16:00' }, slotDurationMinutes: 60 },
  { id: 'd4', name: 'Dr. Marcus Lee', specialization: 'Oral Surgeon', emoji: '🧑', bio: 'Board-certified oral surgeon specializing in implants and extractions.', workingHours: { start: '09:00', end: '15:00' }, slotDurationMinutes: 60 },
]

export const SERVICES: Service[] = [
  { id: 's1', title: 'General Checkup', description: 'Full oral health examination and professional cleaning', price: 80, durationMinutes: 30, icon: '🦷' },
  { id: 's2', title: 'Teeth Whitening', description: 'Professional in-office whitening for a radiant smile', price: 250, durationMinutes: 60, icon: '✨' },
  { id: 's3', title: 'Dental Implant', description: 'Permanent, natural-looking tooth replacement solution', price: 1200, durationMinutes: 90, icon: '🔬' },
  { id: 's4', title: 'Orthodontics', description: 'Braces and clear aligners for perfect teeth alignment', price: 2500, durationMinutes: 45, icon: '😁' },
  { id: 's5', title: 'Root Canal', description: 'Advanced treatment of infected or damaged tooth pulp', price: 600, durationMinutes: 75, icon: '💉' },
  { id: 's6', title: 'Porcelain Veneers', description: 'Custom porcelain shells for a flawless bright smile', price: 900, durationMinutes: 60, icon: '💎' },
]

function addDays(d: Date, n: number): Date {
  const r = new Date(d); r.setDate(r.getDate() + n); return r
}
function fmt(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
const today = new Date()

export const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: 'a1', userId: 'user1', doctorId: 'd1', serviceId: 's1', date: fmt(addDays(today, 3)), timeSlot: '10:00', status: 'confirmed', patientName: 'John Smith', patientEmail: 'john@example.com', patientPhone: '+1 555 0001', createdAt: new Date().toISOString() },
  { id: 'a2', userId: 'user1', doctorId: 'd2', serviceId: 's4', date: fmt(addDays(today, 7)), timeSlot: '14:00', status: 'pending', patientName: 'John Smith', patientEmail: 'john@example.com', patientPhone: '+1 555 0001', createdAt: new Date().toISOString() },
  { id: 'a3', userId: 'user1', doctorId: 'd3', serviceId: 's2', date: fmt(addDays(today, -5)), timeSlot: '11:00', status: 'confirmed', patientName: 'John Smith', patientEmail: 'john@example.com', patientPhone: '+1 555 0001', createdAt: new Date().toISOString() },
  { id: 'a4', userId: 'user2', doctorId: 'd1', serviceId: 's3', date: fmt(addDays(today, 2)), timeSlot: '10:00', status: 'pending', patientName: 'Alice Brown', patientEmail: 'alice@example.com', patientPhone: '+1 555 0002', createdAt: new Date().toISOString() },
  { id: 'a5', userId: 'user3', doctorId: 'd4', serviceId: 's5', date: fmt(addDays(today, 1)), timeSlot: '09:00', status: 'confirmed', patientName: 'Bob Martin', patientEmail: 'bob@example.com', patientPhone: '+1 555 0003', createdAt: new Date().toISOString() },
  { id: 'a6', userId: 'user4', doctorId: 'd2', serviceId: 's6', date: fmt(addDays(today, -2)), timeSlot: '15:00', status: 'cancelled', patientName: 'Maria Garcia', patientEmail: 'maria@example.com', patientPhone: '+1 555 0004', createdAt: new Date().toISOString() },
]
