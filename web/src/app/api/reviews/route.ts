import { NextRequest, NextResponse } from "next/server";
import { addVerifiedReview } from "@/lib/store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { appointmentId, overallRating, waitTimeRating, comment } = body;

    if (!appointmentId || !overallRating) {
      return NextResponse.json(
        { error: "رقم الحجز والتقييم العام مطلوبان" },
        { status: 400 }
      );
    }

    const review = addVerifiedReview(
      appointmentId,
      Number(overallRating),
      Number(waitTimeRating || overallRating),
      (comment || "").trim() || "زيارة موثقة وتنظيم ممتاز."
    );

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذر حفظ التقييم";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
