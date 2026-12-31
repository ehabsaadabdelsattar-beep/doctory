import { getStore } from "@/lib/store";
import { ProfileClient } from "@/components/ProfileClient";

export default function PatientProfilePage() {
  const store = getStore();

  return (
    <ProfileClient
      initialPatient={store.patient}
      initialAppointments={store.appointments.filter((a) => a.isMine)}
      initialDoctors={store.doctors}
      initialClinics={store.clinics}
    />
  );
}
