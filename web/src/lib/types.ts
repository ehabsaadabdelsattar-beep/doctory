export type AppointmentStatus =
  | "booked"
  | "checked_in"
  | "in_progress"
  | "completed"
  | "skipped"
  | "cancelled";

export type AppointmentSource = "app" | "walk_in" | "phone";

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
  distanceKm: number;
  consultationFee: number;
  followUpFee: number;
  avgMinutesPerPatient: number;
  avgRating: number;
  reviewCount: number;
  availableNow: boolean;
  bio: string;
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
  status: AppointmentStatus;
  qrToken: string;
  isMine: boolean;
  reviewed: boolean;
  createdAt: string;
}
