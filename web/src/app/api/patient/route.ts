import { NextRequest, NextResponse } from "next/server";
import { addFamilyMember, getStore } from "@/lib/store";

export async function GET() {
  const store = getStore();
  return NextResponse.json({
    patient: store.patient,
    appointments: store.appointments.filter((a) => a.isMine),
    doctors: store.doctors,
    clinics: store.clinics,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, relation, age } = body;
    if (!name || !relation || !age) {
      return NextResponse.json(
        { error: "الاسم وصلة القرابة والعمر مطلوبون" },
        { status: 400 }
      );
    }
    const member = addFamilyMember(
      String(name).trim(),
      String(relation).trim(),
      Number(age)
    );
    return NextResponse.json({ member }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذر إضافة الفرد";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
