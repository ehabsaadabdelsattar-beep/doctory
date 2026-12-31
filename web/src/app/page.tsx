import { getStore } from "@/lib/store";
import { PatientHomeClient } from "@/components/PatientHomeClient";

export default function HomePage() {
  const store = getStore();

  return (
    <PatientHomeClient
      initialDoctors={store.doctors}
      initialClinics={store.clinics}
      initialAppointments={store.appointments}
    />
  );
}
