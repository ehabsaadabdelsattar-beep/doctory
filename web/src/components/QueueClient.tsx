"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  QrCode,
  Star,
  CheckCircle2,
  Clock,
  ShieldCheck,
  X,
  MapPin,
  Navigation,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type {
  AppointmentRecord,
  ClinicQueueSession,
  DoctorProfile,
} from "@/lib/types";

interface Props {
  initialAppointments: AppointmentRecord[];
  initialClinics: Record<string, ClinicQueueSession>;
  initialDoctors: DoctorProfile[];
}

export function QueueClient({
  initialAppointments,
  initialClinics,
  initialDoctors,
}: Props) {
  const [appointments, setAppointments] =
    useState<AppointmentRecord[]>(initialAppointments);
  const [clinics, setClinics] =
    useState<Record<string, ClinicQueueSession>>(initialClinics);
  const [doctors, setDoctors] = useState<DoctorProfile[]>(initialDoctors);

  const [reviewTarget, setReviewTarget] = useState<AppointmentRecord | null>(
    null
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  async function fetchQueue() {
    const res = await fetch("/api/queue", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAppointments(data.appointments);
      setClinics(data.clinics);
      setDoctors(data.doctors);
    }
  }

  useEffect(() => {
    const timer = setInterval(fetchQueue, 4000);
    return () => clearInterval(timer);
  }, []);

  async function handleCancel(appointmentId: string) {
    const res = await fetch("/api/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel", appointmentId }),
    });
    if (res.ok) {
      await fetchQueue();
    }
  }

  async function submitReview() {
    if (!reviewTarget) return;
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId: reviewTarget.id,
          overallRating: rating,
          waitTimeRating: rating,
          comment,
        }),
      });
      if (res.ok) {
        setReviewTarget(null);
        setComment("");
        await fetchQueue();
      }
    } finally {
      setSubmittingReview(false);
    }
  }

  const myAppointments = appointments
    .filter((a) => a.isMine)
    .slice()
    .reverse();

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <Card className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1F2937]">
            مواعيدي وتفاصيل الحجز والدور اللحظي
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            تحديث تلقائي كل 4 ثوانٍ متزامن مع شاشة السكرتارية في العيادة
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={fetchQueue}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span>تحديث الحالة</span>
        </Button>
      </Card>

      {myAppointments.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <Clock className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            لا توجد حجوزات نشطة حالياً
          </p>
          <p className="text-xs text-slate-500">
            اختر طبيباً من الدليل لحجز دورك ومتابعته لحظياً.
          </p>
          <Link
            href="/"
            className="inline-flex px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
          >
            تصفح الأطباء
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {myAppointments.map((appt) => {
            const clinic = clinics[appt.clinicId];
            const doc = doctors.find((d) => d.id === appt.doctorId);
            if (!clinic || !doc) return null;

            const ahead = Math.max(
              0,
              appt.queueNumber - clinic.currentNumber - 1
            );
            const eta =
              appt.status === "completed" ||
              appt.status === "in_progress" ||
              appt.status === "cancelled"
                ? 0
                : (ahead + 1) * doc.avgMinutesPerPatient;

            const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${doc.lat},${doc.lng}`;

            return (
              <Card key={appt.id} className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div>
                    <Link
                      href={`/doctors/${doc.id}`}
                      className="text-base font-extrabold text-[#1F2937] hover:text-[#2563EB] transition"
                    >
                      {doc.name} — {doc.specialty}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {clinic.clinicName}
                    </p>
                  </div>
                  <Badge
                    variant={
                      appt.status === "completed"
                        ? "success"
                        : appt.status === "cancelled"
                        ? "danger"
                        : appt.status === "in_progress"
                        ? "primary"
                        : clinic.paused
                        ? "warning"
                        : "primary"
                    }
                  >
                    {appt.status === "completed"
                      ? "تم إتمام الكشف"
                      : appt.status === "cancelled"
                      ? "تم إلغاء الحجز"
                      : appt.status === "in_progress"
                      ? "دورك الآن داخل الكشف"
                      : clinic.paused
                      ? "العيادة متوقفة مؤقتاً"
                      : "في انتظار الدور"}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 text-center bg-[#F5F7FA] rounded-xl py-4 border border-slate-200">
                  <div className="px-2">
                    <p className="text-[11px] text-slate-500">رقم دورك</p>
                    <p className="text-2xl font-extrabold text-[#2563EB] tabular-nums mt-0.5">
                      #{appt.queueNumber}
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="text-[11px] text-slate-500">الحالي بالعيادة</p>
                    <p className="text-2xl font-extrabold text-[#1F2937] tabular-nums mt-0.5">
                      #{clinic.currentNumber}
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="text-[11px] text-slate-500">الانتظار المتوقع</p>
                    <p className="text-2xl font-extrabold text-[#1F2937] tabular-nums mt-0.5">
                      {appt.status === "completed"
                        ? "انتهى"
                        : appt.status === "cancelled"
                        ? "ملغي"
                        : `${eta} د`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F5F7FA] rounded-xl p-4 border border-slate-200 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">اسم المريض:</span>
                    <span className="font-bold text-[#1F2937]">
                      {appt.patientName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">نوع الزيارة:</span>
                    <span className="font-bold text-[#1F2937]">
                      {appt.visitType === "follow_up" ? "استشارة" : "كشف جديد"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">رسوم الكشف:</span>
                    <span className="font-extrabold text-[#2563EB]">
                      {appt.feeAtBooking} ج.م (الدفع في العيادة)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">عنوان العيادة:</span>
                    <span className="font-semibold text-[#1F2937]">
                      {doc.area} — {doc.address}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F7FA] border border-slate-200 font-semibold text-slate-700">
                      <QrCode className="w-4 h-4 text-[#2563EB]" />
                      <span>رمز الحضور: {appt.qrToken}</span>
                    </span>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-[#2563EB] hover:border-[#2563EB] transition"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>الاتجاهات على الخريطة</span>
                    </a>
                    <Link
                      href={`/doctors/${doc.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 hover:border-slate-300"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>ملف الطبيب</span>
                    </Link>
                  </div>

                  <div className="flex items-center gap-2">
                    {appt.status === "booked" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCancel(appt.id)}
                        className="text-red-600 hover:bg-red-50 hover:border-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>إلغاء الحجز</span>
                      </Button>
                    )}

                    {appt.status === "completed" && !appt.reviewed ? (
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => setReviewTarget(appt)}
                      >
                        <Star className="w-4 h-4" />
                        <span>قيّم الزيارة الآن</span>
                      </Button>
                    ) : appt.reviewed ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                        <span>تم نشر تقييمك الموثق</span>
                      </span>
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {reviewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4"
        >
          <Card className="max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-[#1F2937]">
                تقييم موثق للزيارة رقم #{reviewTarget.queueNumber}
              </h3>
              <button
                onClick={() => setReviewTarget(null)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span>تم التحقق من إتمام الكشف الفعلي في العيادة</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="font-bold text-[#1F2937] mb-2">التقييم العام:</p>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`تقييم ${value} من 5`}
                      className={`p-2 rounded-xl border transition ${
                        value <= rating
                          ? "bg-amber-50 border-amber-300 text-amber-500"
                          : "bg-[#F5F7FA] border-slate-200 text-slate-300"
                      }`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          value <= rating ? "fill-amber-400" : ""
                        }`}
                      />
                    </button>
                  ))}
                  <span className="mr-2 font-bold text-slate-600 tabular-nums">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <label className="block font-bold text-[#1F2937]">
                رأيك في الكشف ووقت الانتظار:
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="اكتب تجربتك الحقيقية لمساعدة المرضى الآخرين..."
                  className="w-full mt-1.5 p-3 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                />
              </label>
            </div>

            <div className="flex gap-2.5 pt-1">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setReviewTarget(null)}
              >
                إلغاء
              </Button>
              <Button
                className="flex-1"
                onClick={submitReview}
                disabled={submittingReview}
              >
                {submittingReview ? "جاري النشر..." : "نشر التقييم الموثق"}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
