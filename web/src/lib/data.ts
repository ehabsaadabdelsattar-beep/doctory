import { getSupabaseClient } from "./supabase";
import { getStore } from "./store";
import type { ClinicQueueSession, DoctorProfile } from "./types";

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
      id, name, address, lat, lng, consultation_fee, follow_up_fee, avg_minutes_per_patient, is_active,
      area:areas(name_ar),
      doctor:doctors(
        id, title, bio, avg_rating, review_count, verification_status,
        user:users(full_name),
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

    const userData = Array.isArray(docData.user) ? docData.user[0] : docData.user;
    const specData = Array.isArray(docData.specialty)
      ? docData.specialty[0]
      : docData.specialty;

    doctors.push({
      id: docData.id,
      clinicId: row.id,
      name: userData?.full_name || "طبيب دكتوري",
      title: docData.title,
      specialty: specData?.name_ar || "عام",
      area: areaData?.name_ar || "القاهرة",
      address: row.address,
      distanceKm: 1.2,
      consultationFee: Number(row.consultation_fee),
      followUpFee: Number(row.follow_up_fee),
      avgMinutesPerPatient: row.avg_minutes_per_patient,
      avgRating: Number(docData.avg_rating || 0),
      reviewCount: docData.review_count || 0,
      availableNow: true,
      bio: docData.bio || "",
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
