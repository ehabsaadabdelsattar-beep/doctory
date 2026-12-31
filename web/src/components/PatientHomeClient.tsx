"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MapPin, Search, Star, Clock, ShieldCheck, Bot, X } from "lucide-react";
import type {
  AppointmentRecord,
  ClinicQueueSession,
  DoctorProfile,
} from "@/lib/types";

interface Props {
  initialDoctors: DoctorProfile[];
  initialClinics: Record<string, ClinicQueueSession>;
  initialAppointments: AppointmentRecord[];
}

const SPECIALTIES = ["الكل", "باطنة", "عظام", "نساء وتوليد", "أسنان", "أطفال"];

export function PatientHomeClient({
  initialDoctors,
  initialClinics,
  initialAppointments,
}: Props) {
  const router = useRouter();
  const [specialty, setSpecialty] = useState("الكل");
  const [query, setQuery] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);

  const activeMyAppt = initialAppointments.find(
    (a) => a.isMine && ["booked", "checked_in", "in_progress"].includes(a.status)
  );
  const activeClinic = activeMyAppt ? initialClinics[activeMyAppt.clinicId] : null;
  const activeDoc = activeMyAppt
    ? initialDoctors.find((d) => d.id === activeMyAppt.doctorId)
    : null;

  const filteredDoctors = initialDoctors.filter((d) => {
    const matchSpec = specialty === "الكل" || d.specialty === specialty;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.specialty.includes(q) ||
      d.area.includes(q);
    return matchSpec && matchQuery;
  });

  async function handleBook(doctor: DoctorProfile) {
    setBookingLoading(doctor.id);
    try {
      const res = await fetch("/api/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "book",
          clinicId: doctor.clinicId,
          patientName: "محمد أحمد",
          source: "app",
        }),
      });
      if (res.ok) {
        router.push("/queue");
        router.refresh();
      }
    } finally {
      setBookingLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Hero / Search Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
              القاهرة — مدينة نصر
            </p>
            <h1 className="text-xl font-extrabold text-[#1F2937] mt-0.5">
              صباح الخير، محمد 👋
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-[#22C55E]/15 text-[#15803D] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            تقييمات موثقة من مرضى حقيقيين
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن دكتور، تخصص، أو منطقة..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <Link
            href="/assistant"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition shrink-0"
          >
            <Bot className="w-4 h-4" />
            اسأل المساعد الطبي الذكي
          </Link>
        </div>

        {/* Specialty Chips */}
        <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap pt-1">
          {SPECIALTIES.map((sp) => (
            <button
              key={sp}
              onClick={() => setSpecialty(sp)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                specialty === sp
                  ? "bg-[#2563EB] text-white"
                  : "bg-[#F5F7FA] text-slate-700 border border-slate-200 hover:border-[#2563EB]"
              }`}
            >
              {sp}
            </button>
          ))}
        </div>
      </section>

      {/* Active Queue Banner */}
      {activeMyAppt && activeClinic && activeDoc && (
        <section className="bg-[#2563EB] text-white rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <p className="text-xs text-blue-100">
              حجزك اليوم عند {activeDoc.name} — {activeClinic.clinicName}
            </p>
            <p className="text-base font-extrabold">
              دورك رقم #{activeMyAppt.queueNumber} • الحالي داخل الكشف #
              {activeClinic.currentNumber}
            </p>
            <p className="text-xs text-blue-100">
              {activeMyAppt.status === "in_progress"
                ? "تفضل بالدخول الآن!"
                : `متبقي قبلك ${Math.max(
                    0,
                    activeMyAppt.queueNumber - activeClinic.currentNumber - 1
                  )} حالة`}
            </p>
          </div>
          <Link
            href="/queue"
            className="px-4 py-2.5 rounded-xl bg-white text-[#2563EB] text-xs font-extrabold hover:bg-blue-50 transition"
          >
            متابعة الدور لحظياً
          </Link>
        </section>
      )}

      {/* Doctors Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">أقرب الأطباء إليك</h2>
          <span className="text-xs text-slate-500">
            {filteredDoctors.length} طبيب متاح
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDoctors.map((doc) => {
            const waitingCount = initialAppointments.filter(
              (a) =>
                a.clinicId === doc.clinicId &&
                (a.status === "booked" || a.status === "checked_in")
            ).length;

            return (
              <div
                key={doc.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3.5 shadow-sm hover:border-[#60A5FA] transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center font-extrabold text-base shrink-0">
                      {doc.name.split(" ")[1]?.[0] || "د"}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">{doc.name}</h3>
                      <p className="text-xs text-slate-500">{doc.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        📍 {doc.area} ({doc.distanceKm} كم)
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                      doc.availableNow
                        ? "bg-[#22C55E]/15 text-[#15803D]"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {doc.availableNow ? "متاح الآن" : "غداً"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#F5F7FA] rounded-xl p-2.5 border border-slate-200">
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <strong>{doc.avgRating}</strong> ({doc.reviewCount} تقييم موثق)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                    بالانتظار: <strong>{waitingCount}</strong>
                  </span>
                  <span className="font-extrabold text-[#2563EB]">
                    {doc.consultationFee} ج.م
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedDoctor(doc)}
                    className="flex-1 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs font-semibold hover:border-[#2563EB] transition"
                  >
                    التفاصيل والتقييمات
                  </button>
                  <button
                    onClick={() => handleBook(doc)}
                    disabled={bookingLoading === doc.id}
                    className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60 transition"
                  >
                    {bookingLoading === doc.id ? "جاري الحجز..." : "احجز دورك الآن"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Doctor Details & Verified Reviews Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold">{selectedDoctor.name}</h3>
                <p className="text-xs text-slate-500">
                  {selectedDoctor.title} • {selectedDoctor.area}
                </p>
              </div>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              {selectedDoctor.bio}
            </p>
            <p className="text-xs text-slate-500">📍 {selectedDoctor.address}</p>

            <div className="grid grid-cols-3 gap-2 text-center text-xs bg-[#F5F7FA] p-3 rounded-xl border border-slate-200">
              <div>
                <p className="text-slate-500">الكشف</p>
                <p className="font-bold">{selectedDoctor.consultationFee} ج.م</p>
              </div>
              <div>
                <p className="text-slate-500">الاستشارة</p>
                <p className="font-bold">{selectedDoctor.followUpFee} ج.م</p>
              </div>
              <div>
                <p className="text-slate-500">متوسط الكشف</p>
                <p className="font-bold">
                  {selectedDoctor.avgMinutesPerPatient} دقيقة
                </p>
              </div>
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto">
              <h4 className="text-xs font-bold">
                آراء المرضى (زيارات موثقة فقط ✓)
              </h4>
              {selectedDoctor.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex justify-between">
                    <span className="font-bold">
                      {rev.userName}{" "}
                      <span className="text-[#15803D] font-semibold">
                        ✓ حضر الكشف
                      </span>
                    </span>
                    <span>⭐ {rev.overallRating}</span>
                  </div>
                  <p className="text-slate-600">{rev.comment}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                const d = selectedDoctor;
                setSelectedDoctor(null);
                handleBook(d);
              }}
              className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700"
            >
              احجز الآن واحصل على رقم دورك
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
