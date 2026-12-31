import { getSupabaseClient } from "./supabase";
import { getStore } from "./store";
import type { ClinicQueueSession, DoctorProfile } from "./types";

const DEFAULT_SCHEDULES = [
  { day: "السبت", hours: "05:00 م – 09:30 م" },
  { day: "الأحد", hours: "05:00 م – 09:30 م" },
  { day: "الإثنين", hours: "05:00 م – 09:30 م" },
  { day: "الأربعاء", hours: "04:00 م – 08:30 م" },
];

export async function fetchDoctorsAndClinics(): Promise<{
  source: "supabase" | "memory";
  doctors: DoctorProfile[];
  clinics: Record<string, ClinicQueueSession>;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const store = getStore();
    return { source: "memory", doctors: store.doctors, clinics: store.clinics };
  }

  const { data: clinicsRows, error: clinicsError } = await supabase
    .from("clinics")
    .select(
      `
      id, name, address, phone, lat, lng, consultation_fee, follow_up_fee, follow_up_days, avg_minutes_per_patient, is_active,
      area:areas(name_ar),
      doctor:doctors(
        id, display_name, title, bio, years_experience, avg_rating, review_count, verification_status,
        specialty:specialties(name_ar)
      )
    `
    )
    .eq("is_active", true);

  if (clinicsError || !clinicsRows || clinicsRows.length === 0) {
    const store = getStore();
    return { source: "memory", doctors: store.doctors, clinics: store.clinics };
  }

  const today = new Date().toISOString().slice(0, 10);
  const { data: sessionsRows } = await supabase
    .from("queue_sessions")
    .select("*")
    .eq("session_date", today);

  const sessionByClinic = new Map(
    (sessionsRows || []).map((s) => [s.clinic_id, s])
  );

  const doctors: DoctorProfile[] = [];
  const clinics: Record<string, ClinicQueueSession> = {};

  for (const row of clinicsRows) {
    const docData = Array.isArray(row.doctor) ? row.doctor[0] : row.doctor;
    const areaData = Array.isArray(row.area) ? row.area[0] : row.area;
    if (!docData) continue;

    const specData = Array.isArray(docData.specialty)
      ? docData.specialty[0]
      : docData.specialty;

    doctors.push({
      id: docData.id,
      clinicId: row.id,
      name: docData.display_name || "طبيب دكتوري",
      title: docData.title,
      specialty: specData?.name_ar || "عام",
      area: areaData?.name_ar || "القاهرة",
      address: row.address,
      clinicPhone: row.phone || "0220000000",
      lat: Number(row.lat || 30.0444),
      lng: Number(row.lng || 31.2357),
      distanceKm: 1.2,
      yearsExperience: docData.years_experience || 10,
      consultationFee: Number(row.consultation_fee),
      followUpFee: Number(row.follow_up_fee),
      followUpDays: row.follow_up_days || 14,
      avgMinutesPerPatient: row.avg_minutes_per_patient,
      avgRating: Number(docData.avg_rating || 0),
      reviewCount: docData.review_count || 0,
      availableNow: true,
      bio: docData.bio || "",
      schedules: DEFAULT_SCHEDULES,
      reviews: [],
    });

    const session = sessionByClinic.get(row.id);
    clinics[row.id] = {
      clinicId: row.id,
      clinicName: row.name,
      doctorId: docData.id,
      currentNumber: session?.current_number ?? 0,
      lastIssuedNumber: session?.last_issued_number ?? 0,
      paused: session?.status === "paused",
      delayMinutes: session?.delay_minutes ?? 0,
    };
  }

  return { source: "supabase", doctors, clinics };
}
