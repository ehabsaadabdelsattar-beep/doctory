import { NextRequest, NextResponse } from "next/server";
import { fetchDoctorsAndClinics } from "@/lib/data";
import { getStore } from "@/lib/store";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const specialty = searchParams.get("specialty")?.trim();
  const q = searchParams.get("q")?.trim().toLowerCase();

  const { source, doctors: allDoctors, clinics } = await fetchDoctorsAndClinics();
  const doctors = allDoctors.filter((doc) => {
    const matchSpecialty =
      !specialty || specialty === "الكل" || doc.specialty === specialty;
    const matchQuery =
      !q ||
      doc.name.toLowerCase().includes(q) ||
      doc.specialty.includes(q) ||
      doc.area.includes(q);
    return matchSpecialty && matchQuery;
  });

  return NextResponse.json({
    source,
    doctors,
    clinics,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      title,
      specialty,
      area,
      address,
      clinicPhone,
      consultationFee,
      followUpFee,
      yearsExperience,
      bio,
      lat,
      lng,
    } = body;

    if (!name || !specialty || !area || !address || !consultationFee) {
      return NextResponse.json(
        { error: "يرجى استكمال البيانات الأساسية للطبيب والعيادة" },
        { status: 400 }
      );
    }

    const store = getStore();
    const docId = `d-${Date.now()}`;
    const clinicId = `c-${Date.now()}`;
    const formattedName = String(name).startsWith("د.")
      ? String(name).trim()
      : `د. ${String(name).trim()}`;

    const newDoctor = {
      id: docId,
      clinicId,
      name: formattedName,
      title: String(title || `أخصائي ${specialty}`).trim(),
      specialty: String(specialty).trim(),
      area: String(area).trim(),
      address: String(address).trim(),
      clinicPhone: String(clinicPhone || "0220000000").trim(),
      lat: Number(lat || 30.0444),
      lng: Number(lng || 31.2357),
      distanceKm: 1.5,
      yearsExperience: Number(yearsExperience || 5),
      consultationFee: Number(consultationFee),
      followUpFee: Number(followUpFee || 0),
      followUpDays: 14,
      avgMinutesPerPatient: 15,
      avgRating: 5.0,
      reviewCount: 0,
      availableNow: true,
      bio:
        String(bio || "").trim() ||
        `${title || `أخصائي ${specialty}`} في ${area}.`,
      schedules: [
        { day: "السبت", hours: "05:00 م – 09:00 م" },
        { day: "الإثنين", hours: "05:00 م – 09:00 م" },
        { day: "الأربعاء", hours: "05:00 م – 09:00 م" },
      ],
      reviews: [],
    };

    store.doctors.unshift(newDoctor);
    store.clinics[clinicId] = {
      clinicId,
      clinicName: `عيادة ${formattedName} — ${area}`,
      doctorId: docId,
      currentNumber: 0,
      lastIssuedNumber: 0,
      paused: false,
      delayMinutes: 0,
    };

    return NextResponse.json({ doctor: newDoctor }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذر تسجيل الطبيب";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
