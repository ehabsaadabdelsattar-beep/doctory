import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";

const RED_FLAG_KEYWORDS = [
  "ألم صدر",
  "ضيق تنفس",
  "فقدان وعي",
  "إغماء",
  "نزيف شديد",
  "جلطة",
];

export async function POST(request: NextRequest) {
  const { message } = await request.json();
  const text = String(message || "").trim();

  if (!text) {
    return NextResponse.json(
      { error: "يرجى كتابة الأعراض أولاً" },
      { status: 400 }
    );
  }

  const isEmergency = RED_FLAG_KEYWORDS.some((kw) => text.includes(kw));
  if (isEmergency) {
    return NextResponse.json({
      isEmergency: true,
      reply:
        "🚨 تنبيه طوارئ: الأعراض التي ذكرتها قد تتطلب تدخلاً طبياً عاجلاً. يُرجى التوجه فوراً لأقرب قسم طوارئ أو الاتصال بالإسعاف (123) وعدم الانتظار لحجز عيادة.",
      disclaimer: "هذا التوجيه استرشادي للسلامة العامة ولا يغني عن الطوارئ الطبية.",
      recommendedDoctor: null,
    });
  }

  const store = getStore();
  let recommendedSpecialty = "باطنة";
  let reply =
    "بناءً على الأعراض المذكورة، يُنصح بمراجعة طبيب باطنة عامة لإجراء الفحص السريري وتحديد الفحوصات اللازمة.";

  if (
    text.includes("ركب") ||
    text.includes("عظم") ||
    text.includes("ظهر") ||
    text.includes("مفصل") ||
    text.includes("كسر")
  ) {
    recommendedSpecialty = "عظام";
    reply =
      "الأعراض قد تشير إلى إجهاد عضلي أو التهاب في المفاصل/الغضاريف. يُفضل تجنب المجهود الزائد وحجز كشف عظام للتقييم الدقيق.";
  } else if (
    text.includes("سنان") ||
    text.includes("ضرس") ||
    text.includes("لثة")
  ) {
    recommendedSpecialty = "أسنان";
    reply =
      "يُفضل فحص السن واللثة لدى طبيب الأسنان مع عمل أشعة موضعية إذا لزم الأمر لتحديد سبب الألم.";
  } else if (text.includes("حمل") || text.includes("نساء")) {
    recommendedSpecialty = "نساء وتوليد";
    reply =
      "يُنصح بالمتابعة مع طبيبة نساء وتوليد للاطمئنان وإجراء الفحص اللازم.";
  }

  const recommendedDoctor =
    store.doctors.find((d) => d.specialty === recommendedSpecialty) ||
    store.doctors[0];

  return NextResponse.json({
    isEmergency: false,
    recommendedSpecialty,
    reply,
    disclaimer:
      "⚠️ تنبيه طبي: هذه المعلومات استرشادية فقط وليست تشخيصاً طبياً نهائياً.",
    recommendedDoctor,
  });
}
