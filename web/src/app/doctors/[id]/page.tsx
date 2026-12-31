import { notFound } from "next/navigation";
import { getStore } from "@/lib/store";
import { fetchDoctorsAndClinics } from "@/lib/data";
import { DoctorProfileClient } from "@/components/DoctorProfileClient";

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = getStore();
  const { doctors, clinics } = await fetchDoctorsAndClinics();

  const doctor = doctors.find((d) => d.id === id) || store.doctors.find((d) => d.id === id);
  if (!doctor) {
    notFound();
  }

  const clinic = clinics[doctor.clinicId] || store.clinics[doctor.clinicId];
  const waitingCount = store.appointments.filter(
    (a) =>
      a.clinicId === doctor.clinicId &&
      (a.status === "booked" || a.status === "checked_in")
  ).length;

  return (
    <DoctorProfileClient
      doctor={doctor}
      clinic={clinic}
      waitingCount={waitingCount}
      patientName={store.patient?.fullName ?? "محمد أحمد"}
      familyMembers={store.patient?.familyMembers ?? []}
    />
  );
}
