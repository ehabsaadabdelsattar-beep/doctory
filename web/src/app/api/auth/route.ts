import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mode, role, fullName, phone, email, area } = body;
    const store = getStore();

    if (!phone) {
      return NextResponse.json(
        { error: "يرجى إدخال رقم الهاتف" },
        { status: 400 }
      );
    }

    if (mode === "register" && role === "patient") {
      if (!fullName) {
        return NextResponse.json(
          { error: "يرجى إدخال الاسم الكامل" },
          { status: 400 }
        );
      }
      store.patient.fullName = String(fullName).trim();
      store.patient.phone = String(phone).trim();
      if (email) store.patient.email = String(email).trim();
      if (area) store.patient.area = String(area).trim();
    }

    return NextResponse.json({
      success: true,
      role: role || "patient",
      user: store.patient,
    });
  } catch {
    return NextResponse.json(
      { error: "تعذر إتمام العملية، حاول مرة أخرى" },
      { status: 400 }
    );
  }
}
