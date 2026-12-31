export type AppointmentStatus =
  | "booked"
  | "checked_in"
  | "in_progress"
  | "completed"
  | "skipped"
  | "cancelled";

export type AppointmentSource = "app" | "walk_in" | "phone";
export type VisitType = "consultation" | "follow_up";

export interface ClinicSchedule {
  day: string;
  hours: string;
}

export interface VerifiedReview {
  id: string;
  appointmentId: string;
  userName: string;
  overallRating: number;
  waitTimeRating: number;
  comment: string;
  createdAt: string;
}

export interface DoctorProfile {
  id: string;
  clinicId: string;
  name: string;
  title: string;
  specialty: string;
  area: string;
  address: string;
  clinicPhone: string;
  lat: number;
  lng: number;
  distanceKm: number;
  yearsExperience: number;
  consultationFee: number;
  followUpFee: number;
  followUpDays: number;
  avgMinutesPerPatient: number;
  avgRating: number;
  reviewCount: number;
  availableNow: boolean;
  bio: string;
  schedules: ClinicSchedule[];
  reviews: VerifiedReview[];
}

export interface ClinicQueueSession {
  clinicId: string;
  clinicName: string;
  doctorId: string;
  currentNumber: number;
  lastIssuedNumber: number;
  paused: boolean;
  delayMinutes: number;
}

export interface AppointmentRecord {
  id: string;
  clinicId: string;
  doctorId: string;
  queueNumber: number;
  patientName: string;
  patientPhone?: string;
  source: AppointmentSource;
  visitType: VisitType;
  feeAtBooking: number;
  paymentStatus: "pay_at_clinic" | "paid_online";
  status: AppointmentStatus;
  qrToken: string;
  isMine: boolean;
  reviewed: boolean;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  age: number;
}

export interface PatientAccount {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  area: string;
  familyMembers: FamilyMember[];
}
