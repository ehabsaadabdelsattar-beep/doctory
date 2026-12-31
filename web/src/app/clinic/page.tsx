import { getStore } from "@/lib/store";
import { ClinicClient } from "@/components/ClinicClient";

export default function ClinicPanelPage() {
  const store = getStore();

  return (
    <ClinicClient
      initialClinics={store.clinics}
      initialAppointments={store.appointments}
    />
  );
}
