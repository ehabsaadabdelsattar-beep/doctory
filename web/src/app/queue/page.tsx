import { getStore } from "@/lib/store";
import { QueueClient } from "@/components/QueueClient";

export default function QueuePage() {
  const store = getStore();

  return (
    <QueueClient
      initialAppointments={store.appointments}
      initialClinics={store.clinics}
      initialDoctors={store.doctors}
    />
  );
}
