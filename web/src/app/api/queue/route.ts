import { NextRequest, NextResponse } from "next/server";
import {
  advanceClinicQueue,
  cancelAppointment,
  getStore,
  issueTicket,
} from "@/lib/store";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const clinicId = searchParams.get("clinicId");
  const store = getStore();

  const appointments = clinicId
    ? store.appointments.filter((a) => a.clinicId === clinicId)
    : store.appointments;

  return NextResponse.json({
    clinics: store.clinics,
    doctors: store.doctors,
    appointments,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, clinicId, patientName, appointmentId, source, visitType } =
      body;
    const store = getStore();

    if (action === "book") {
      if (!clinicId || !patientName) {
        return NextResponse.json(
          { error: "بيانات الحجز غير مكتملة" },
          { status: 400 }
        );
      }
      const ticket = issueTicket(
        clinicId,
        patientName,
        source || "app",
        source !== "walk_in" && source !== "phone",
        visitType || "consultation"
      );
      return NextResponse.json({ ticket, clinic: store.clinics[clinicId] });
    }

    if (action === "next") {
      const clinic = advanceClinicQueue(clinicId);
      return NextResponse.json({ clinic });
    }

    if (action === "toggle_pause") {
      const clinic = store.clinics[clinicId];
      if (!clinic) {
        return NextResponse.json(
          { error: "العيادة غير موجودة" },
          { status: 404 }
        );
      }
      clinic.paused = !clinic.paused;
      return NextResponse.json({ clinic });
    }

    if (action === "check_in") {
      const appt = store.appointments.find((a) => a.id === appointmentId);
      if (!appt) {
        return NextResponse.json(
          { error: "الحجز غير موجود" },
          { status: 404 }
        );
      }
      appt.status = "checked_in";
      return NextResponse.json({ appointment: appt });
    }

    if (action === "cancel") {
      const appt = cancelAppointment(appointmentId);
      return NextResponse.json({ appointment: appt });
    }

    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "خطأ غير متوقع";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
