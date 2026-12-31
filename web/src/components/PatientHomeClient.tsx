"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Search,
  Star,
  Clock,
  ShieldCheck,
  Bot,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  LayoutGrid,
  Map as MapIcon,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ClinicMap } from "@/components/ClinicMap";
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

type SortOption = "nearest" | "highest_rated" | "lowest_fee";

export function PatientHomeClient({
  initialDoctors,
  initialClinics,
  initialAppointments,
}: Props) {
  const router = useRouter();
  const [specialty, setSpecialty] = useState("الكل");
  const [areaFilter, setAreaFilter] = useState("الكل");
  const [sortBy, setSortBy] = useState<SortOption>("nearest");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [mapDoctorId, setMapDoctorId] = useState<string>(
    initialDoctors[0]?.id || ""
  );
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);

  const areas = useMemo(() => {
    const unique = Array.from(new Set(initialDoctors.map((d) => d.area)));
    return ["الكل", ...unique];
  }, [initialDoctors]);

  const activeMyAppt = initialAppointments.find(
    (a) => a.isMine && ["booked", "checked_in", "in_progress"].includes(a.status)
  );
  const activeClinic = activeMyAppt ? initialClinics[activeMyAppt.clinicId] : null;
  const activeDoc = activeMyAppt
    ? initialDoctors.find((d) => d.id === activeMyAppt.doctorId)
    : null;

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = initialDoctors.filter((d) => {
      const matchSpec = specialty === "الكل" || d.specialty === specialty;
      const matchArea = areaFilter === "الكل" || d.area === areaFilter;
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialty.includes(q) ||
        d.area.includes(q) ||
        d.title.includes(q);
      return matchSpec && matchArea && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "highest_rated") return b.avgRating - a.avgRating;
      if (sortBy === "lowest_fee") return a.consultationFee - b.consultationFee;
      return a.distanceKm - b.distanceKm;
    });
  }, [initialDoctors, specialty, areaFilter, query, sortBy]);

  const selectedMapDoctor =
    filteredDoctors.find((d) => d.id === mapDoctorId) || filteredDoctors[0];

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
          visitType: "consultation",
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
      {/* Top Search & Filter Workspace */}
      <Card className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>القاهرة الكبرى — مدينة نصر</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F2937] tracking-tight">
              ابحث عن طبيبك واحجز دورك بدون انتظار
            </h1>
          </div>

          <Badge variant="success" className="px-3 py-1.5">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
            <span>تقييمات موثقة بعد الكشف الفعلي</span>
          </Badge>
        </div>

        {/* Unified Search + Area + Sort Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="relative md:col-span-6">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم الطبيب، التخصص، أو المنطقة..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 text-sm text-[#1F2937] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#2563EB] transition"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="تصفية حسب المنطقة"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:border-[#2563EB]"
            >
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a === "الكل" ? "كل المناطق" : a}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <div className="relative flex-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="ترتيب النتائج"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full pr-8 pl-3 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="nearest">الأقرب مسافة</option>
                <option value="highest_rated">الأعلى تقييماً</option>
                <option value="lowest_fee">الأقل سعراً</option>
              </select>
            </div>
          </div>
        </div>

        {/* Specialty Filter Pills + AI Triage Shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap py-0.5">
            {SPECIALTIES.map((sp) => {
              const active = specialty === sp;
              return (
                <button
                  key={sp}
                  onClick={() => setSpecialty(sp)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    active
                      ? "bg-[#2563EB] text-white"
                      : "bg-[#F5F7FA] text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-[#1F2937]"
                  }`}
                >
                  {sp}
                </button>
              );
            })}
          </div>

          <Link
            href="/assistant"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-bold hover:bg-blue-100 transition shrink-0"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>غير متأكد من التخصص؟ اسأل المساعد الذكي</span>
          </Link>
        </div>
      </Card>

      {/* Calm Structured Active Queue Strip */}
      {activeMyAppt && activeClinic && activeDoc && (
        <Card className="border-blue-200 border-r-4 border-r-[#2563EB] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#2563EB]">
                  حجزك النشط اليوم
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs font-semibold text-slate-600">
                  {activeDoc.name} ({activeClinic.clinicName})
                </span>
              </div>
              <p className="text-sm font-extrabold text-[#1F2937] tabular-nums">
                رقم دورك #{activeMyAppt.queueNumber} — الحالي داخل الكشف #
                {activeClinic.currentNumber}
              </p>
              <p className="text-xs text-slate-500">
                {activeMyAppt.status === "in_progress"
                  ? "تفضل بالدخول لغرفة الكشف الآن"
                  : `متبقي قبلك ${Math.max(
                      0,
                      activeMyAppt.queueNumber - activeClinic.currentNumber - 1
                    )} حالات في الطابور`}
              </p>
            </div>
          </div>

          <Link
            href="/queue"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition shrink-0"
          >
            <span>تفاصيل الحجز والدور</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </Card>
      )}

      {/* Results Header + List/Map Toggle */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-extrabold text-[#1F2937]">
              الأطباء المتاحون
            </h2>
            <span className="text-xs font-medium text-slate-500">
              ({filteredDoctors.length} نتيجة)
            </span>
          </div>

          <div className="inline-flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === "list"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 hover:text-[#1F2937]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>القائمة</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === "map"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 hover:text-[#1F2937]"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>الخريطة</span>
            </button>
          </div>
        </div>

        {filteredDoctors.length === 0 ? (
          <Card className="p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">
              لا توجد نتائج مطابقة لبحثك
            </p>
            <p className="text-xs text-slate-500">
              جرّب تغيير التخصص أو المنطقة أو مسح نص البحث.
            </p>
          </Card>
        ) : viewMode === "map" && selectedMapDoctor ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-2.5 max-h-[420px] overflow-y-auto">
              {filteredDoctors.map((doc) => {
                const active = doc.id === selectedMapDoctor.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setMapDoctorId(doc.id)}
                    className={`w-full text-right p-4 rounded-2xl border transition space-y-1.5 ${
                      active
                        ? "bg-white border-[#2563EB] ring-1 ring-[#2563EB]"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#1F2937]">
                        {doc.name}
                      </span>
                      <span className="text-xs font-bold text-[#2563EB]">
                        {doc.consultationFee} ج.م
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {doc.specialty} • {doc.area} ({doc.distanceKm} كم)
                    </p>
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="inline-flex items-center gap-1 font-bold">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {doc.avgRating}
                      </span>
                      <Link
                        href={`/doctors/${doc.id}`}
                        className="text-[#2563EB] font-bold hover:underline"
                      >
                        فتح البروفايل
                      </Link>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="lg:col-span-7">
              <ClinicMap
                clinicName={
                  initialClinics[selectedMapDoctor.clinicId]?.clinicName ||
                  selectedMapDoctor.name
                }
                address={selectedMapDoctor.address}
                lat={selectedMapDoctor.lat}
                lng={selectedMapDoctor.lng}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDoctors.map((doc) => {
              const waitingCount = initialAppointments.filter(
                (a) =>
                  a.clinicId === doc.clinicId &&
                  (a.status === "booked" || a.status === "checked_in")
              ).length;
              const estWait = waitingCount * doc.avgMinutesPerPatient;

              return (
                <Card
                  key={doc.id}
                  className="p-5 flex flex-col justify-between gap-4 hover:border-[#60A5FA] transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-[#F5F7FA] border border-slate-200 text-[#2563EB] flex items-center justify-center font-extrabold text-base shrink-0">
                        {doc.name.split(" ")[1]?.[0] || "د"}
                      </div>
                      <div className="space-y-0.5">
                        <Link
                          href={`/doctors/${doc.id}`}
                          className="inline-flex items-center gap-1.5 hover:text-[#2563EB] transition"
                        >
                          <h3 className="text-sm font-extrabold">{doc.name}</h3>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                        </Link>
                        <p className="text-xs text-slate-500">{doc.title}</p>
                        <div className="flex items-center gap-2 pt-0.5 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {doc.area} ({doc.distanceKm} كم)
                          </span>
                          <span>•</span>
                          <span className="font-semibold text-slate-600">
                            {doc.specialty}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Badge variant={doc.availableNow ? "success" : "default"}>
                      {doc.availableNow ? "متاح اليوم" : "غداً"}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 bg-[#F5F7FA] rounded-xl border border-slate-200 py-2.5 text-center">
                    <div className="px-2">
                      <p className="text-[11px] text-slate-500">التقييم الموثق</p>
                      <p className="text-xs font-extrabold text-[#1F2937] inline-flex items-center gap-1 mt-0.5 tabular-nums">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {doc.avgRating}
                        <span className="font-normal text-slate-400">
                          ({doc.reviewCount})
                        </span>
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-[11px] text-slate-500">الطابور الحالي</p>
                      <p className="text-xs font-extrabold text-[#1F2937] mt-0.5 tabular-nums">
                        {waitingCount} بالانتظار
                        <span className="font-normal text-slate-400">
                          {" "}
                          (~{estWait} د)
                        </span>
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-[11px] text-slate-500">سعر الكشف</p>
                      <p className="text-xs font-extrabold text-[#2563EB] mt-0.5 tabular-nums">
                        {doc.consultationFee} ج.م
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`/doctors/${doc.id}`}
                      className="flex-1 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition text-center"
                    >
                      ملف الطبيب والمواعيد
                    </Link>
                    <Button
                      onClick={() => handleBook(doc)}
                      disabled={bookingLoading === doc.id}
                      className="flex-1"
                    >
                      {bookingLoading === doc.id
                        ? "جاري الحجز..."
                        : "احجز دورك الآن"}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
