"use client";

import { useEffect, useState } from "react";
import { RefreshCw, QrCode, Star, CheckCircle2 } from "lucide-react";
import type {
  AppointmentRecord,
  ClinicQueueSession,
  DoctorProfile,
} from "@/lib/types";

export default function QueuePage() {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [clinics, setClinics] = useState<Record<string, ClinicQueueSession>>({});
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [loading, setLoading] = useState(true);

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
    setLoading(false);
  }

  useEffect(() => {
    fetchQueue();
    const timer = setInterval(fetchQueue, 4000);
    return () => clearInterval(timer);
  }, []);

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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-extrabold">مواعيدي وتتبع الدور اللحظي</h1>
          <p className="text-xs text-slate-500">
            يتم تحديث رقم الدور تلقائياً مع تحكم السكرتارية في العيادة
          </p>
        </div>
        <button
          onClick={fetchQueue}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold hover:border-[#2563EB]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          تحديث الآن
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
          جاري تحميل حالة الدور...
        </div>
      ) : myAppointments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
          لا توجد حجوزات حالياً. احجز مع طبيب من الصفحة الرئيسية لمتابعة دورك.
        </div>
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
              appt.status === "completed" || appt.status === "in_progress"
                ? 0
                : (ahead + 1) * doc.avgMinutesPerPatient;

            return (
              <div
                key={appt.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold">
                      {doc.name} — {doc.specialty}
                    </h2>
                    <p className="text-xs text-slate-500">{clinic.clinicName}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      appt.status === "completed"
                        ? "bg-[#22C55E]/15 text-[#15803D]"
                        : appt.status === "in_progress"
                        ? "bg-[#2563EB] text-white"
                        : clinic.paused
                        ? "bg-amber-100 text-amber-700"
                        : "bg-blue-50 text-[#2563EB]"
                    }`}
                  >
                    {appt.status === "completed"
                      ? "تم الكشف ✓"
                      : appt.status === "in_progress"
                      ? "دورك الآن داخل الكشف"
                      : clinic.paused
                      ? "العيادة متوقفة مؤقتاً"
                      : "في انتظار الدور"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center bg-[#F5F7FA] rounded-xl p-4 border border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">رقم دورك</p>
                    <p className="text-2xl font-extrabold text-[#2563EB] tabular-nums">
                      #{appt.queueNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">الحالي بالعيادة</p>
                    <p className="text-2xl font-extrabold tabular-nums">
                      #{clinic.currentNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">الانتظار المتوقع</p>
                    <p className="text-2xl font-extrabold tabular-nums">
                      {appt.status === "completed" ? "انتهى" : `${eta} د`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F7FA] border border-slate-200 font-semibold">
                    <QrCode className="w-4 h-4 text-[#2563EB]" />
                    كود الحضور: {appt.qrToken}
                  </span>

                  {appt.status === "completed" && !appt.reviewed ? (
                    <button
                      onClick={() => setReviewTarget(appt)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#22C55E] text-white font-bold hover:bg-green-600 transition"
                    >
                      <Star className="w-4 h-4" />
                      قيّم الزيارة الآن (تقييم موثق)
                    </button>
                  ) : appt.reviewed ? (
                    <span className="inline-flex items-center gap-1 text-[#15803D] font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      تم نشر تقييمك الموثق بنجاح
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Verified Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-extrabold">
              تقييم موثق للزيارة رقم #{reviewTarget.queueNumber}
            </h3>
            <p className="text-xs text-[#15803D] font-semibold">
              ✓ تم التحقق من إتمام الكشف الفعلي في العيادة
            </p>
            <div className="space-y-3 text-xs">
              <label className="block font-semibold">
                التقييم العام:
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200"
                >
                  <option value={5}>⭐⭐⭐⭐⭐ ممتاز (5/5)</option>
                  <option value={4}>⭐⭐⭐⭐ جيد جداً (4/5)</option>
                  <option value={3}>⭐⭐⭐ جيد (3/5)</option>
                  <option value={2}>⭐⭐ مقبول (2/5)</option>
                  <option value={1}>⭐ ضعيف (1/5)</option>
                </select>
              </label>

              <label className="block font-semibold">
                رأيك في الكشف ووقت الانتظار:
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="اكتب تجربتك الحقيقية لمساعدة المرضى..."
                  className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setReviewTarget(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-xs font-semibold"
              >
                إلغاء
              </button>
              <button
                onClick={submitReview}
                disabled={submittingReview}
                className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
              >
                {submittingReview ? "جاري النشر..." : "نشر التقييم الموثق"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
