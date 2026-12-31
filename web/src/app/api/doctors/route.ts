import { NextRequest, NextResponse } from "next/server";
import { fetchDoctorsAndClinics } from "@/lib/data";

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
