import {
  collection, doc, addDoc, updateDoc, deleteDoc, setDoc,
  getDocs, query, where, onSnapshot, serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Appointment, AppointmentStatus } from '../types'

const COL = 'appointments'
const SLOTS_COL = 'bookedSlots' // public read, no personal data

// Validate that a Firestore doc has all required appointment fields
function isValidAppointment(data: Record<string, unknown>): boolean {
  return (
    typeof data.date === 'string' &&
    typeof data.timeSlot === 'string' &&
    typeof data.status === 'string' &&
    typeof data.doctorId === 'string' &&
    typeof data.serviceId === 'string' &&
    typeof data.patientName === 'string'
  )
}

// Slot doc ID — deterministic key: doctorId_date_timeSlot
function slotDocId(doctorId: string, date: string, timeSlot: string): string {
  return `${doctorId}_${date}_${timeSlot.replace(':', '-')}`
}

// ── Create with conflict check ────────────────────────────────────────────────
export async function createAppointment(
  data: Omit<Appointment, 'id' | 'createdAt'>
): Promise<string> {
  // Check conflict in bookedSlots (public collection — works for unauthenticated too)
  const slotId = slotDocId(data.doctorId, data.date, data.timeSlot)
  const slotRef = doc(db, SLOTS_COL, slotId)
  const slotSnap = await getDocs(
    query(
      collection(db, SLOTS_COL),
      where('doctorId', '==', data.doctorId),
      where('date', '==', data.date),
      where('timeSlot', '==', data.timeSlot),
    )
  )
  if (!slotSnap.empty) throw new Error('SLOT_TAKEN')

  // Write appointment (requires auth)
  const ref = await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
  })

  // Write public slot marker (no personal data)
  await setDoc(slotRef, {
    doctorId: data.doctorId,
    date: data.date,
    timeSlot: data.timeSlot,
    appointmentId: ref.id,
  })

  return ref.id
}

// ── Cancel ────────────────────────────────────────────────────────────────────
export async function cancelAppointment(id: string): Promise<void> {
  // Get appointment to find slot doc
  const snap = await getDocs(query(collection(db, COL), where('__name__', '==', id)))
  if (!snap.empty) {
    const data = snap.docs[0].data()
    const slotId = slotDocId(data.doctorId, data.date, data.timeSlot)
    await deleteDoc(doc(db, SLOTS_COL, slotId))
  }
  await updateDoc(doc(db, COL, id), { status: 'cancelled' })
}

// ── Hard delete ───────────────────────────────────────────────────────────────
export async function deleteAppointment(id: string): Promise<void> {
  // Also remove from bookedSlots
  const slotsSnap = await getDocs(
    query(collection(db, SLOTS_COL), where('appointmentId', '==', id))
  )
  for (const d of slotsSnap.docs) await deleteDoc(d.ref)
  await deleteDoc(doc(db, COL, id))
}

// ── Update status (admin) ─────────────────────────────────────────────────────
export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<void> {
  await updateDoc(doc(db, COL, id), { status })

  // If cancelling — remove from public bookedSlots
  if (status === 'cancelled') {
    const slotsSnap = await getDocs(
      query(collection(db, SLOTS_COL), where('appointmentId', '==', id))
    )
    for (const d of slotsSnap.docs) await deleteDoc(d.ref)
  }
}

// ── Get booked slots — reads public bookedSlots, works without auth ───────────
export async function getBookedSlots(doctorId: string, date: string): Promise<string[]> {
  const q = query(
    collection(db, SLOTS_COL),
    where('doctorId', '==', doctorId),
    where('date', '==', date),
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => d.data().timeSlot as string)
}

// ── Subscribe user appointments ───────────────────────────────────────────────
export function subscribeUserAppointments(
  userId: string,
  callback: (appts: Appointment[]) => void
): Unsubscribe {
  const q = query(collection(db, COL), where('userId', '==', userId))
  return onSnapshot(q, snap => {
    const appts = snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Appointment))
      .filter(a => isValidAppointment(a as unknown as Record<string, unknown>))
      .sort((a, b) => b.date.localeCompare(a.date))
    callback(appts)
  })
}

// ── Subscribe ALL appointments (admin) ────────────────────────────────────────
export function subscribeAllAppointments(
  callback: (appts: Appointment[]) => void
): Unsubscribe {
  return onSnapshot(collection(db, COL), snap => {
    const appts = snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Appointment))
      .filter(a => isValidAppointment(a as unknown as Record<string, unknown>))
      .sort((a, b) => a.date.localeCompare(b.date) || a.timeSlot.localeCompare(b.timeSlot))
    callback(appts)
  })
}
