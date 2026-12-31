"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  Phone,
  Star,
  Clock,
  Calendar,
  ArrowRight,
  UserCheck,
  BriefcaseMedical,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ClinicMap } from "@/components/ClinicMap";
import type {
  ClinicQueueSession,
  DoctorProfile,
  FamilyMember,
  VisitType,
} from "@/lib/types";

interface Props {
  doctor: DoctorProfile;
  clinic: ClinicQueueSession;
  waitingCount: number;
  patientName: string;
  familyMembers: FamilyMember[];
}

export function DoctorProfileClient({
  doctor,
  clinic,
  waitingCount,
  patientName,
  familyMembers,
}: Props) {
  const router = useRouter();
  const [selectedPerson, setSelectedPerson] = useState(patientName);
  const [visitType, setVisitType] = useState<VisitType>("consultation");
  const [booking, setBooking] = useState(false);

  const selectedFee =
    visitType === "follow_up" ? doctor.followUpFee : doctor.consultationFee;

  async function handleConfirmBooking() {
    setBooking(true);
    try {
      const res = await fetch("/api/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "book",
          clinicId: doctor.clinicId,
          patientName: selectedPerson,
          source: "app",
          visitType,
        }),
      });
      if (res.ok) {
        router.push("/queue");
        router.refresh();
      }
    } finally {
      setBooking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#2563EB] transition"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة لدليل الأطباء</span>
        </Link>
        <Badge variant={doctor.availableNow ? "success" : "default"}>
          {doctor.availableNow ? "العيادة متاحة اليوم" : "متاح غداً"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Profile Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Doctor Header Card */}
          <Card>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#F5F7FA] border border-slate-200 text-[#2563EB] flex items-center justify-center font-extrabold text-2xl shrink-0">
                  {doctor.name.split(" ")[1]?.[0] || "د"}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-extrabold text-[#1F2937]">
                      {doctor.name}
                    </h1>
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                    <Badge variant="primary">{doctor.specialty}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">{doctor.title}</p>
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-bold text-[#1F2937]">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      {doctor.avgRating} ({doctor.reviewCount} تقييم موثق)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BriefcaseMedical className="w-4 h-4 text-[#2563EB]" />
                      خبرة {doctor.yearsExperience} سنوات
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-[#2563EB]" />
                      {doctor.area} ({doctor.distanceKm} كم)
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
                {doctor.bio}
              </p>
            </CardContent>
          </Card>

          {/* Fees & Live Queue Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4 text-center">
              <p className="text-[11px] text-slate-500">سعر الكشف</p>
              <p className="text-lg font-extrabold text-[#2563EB] mt-1 tabular-nums">
                {doctor.consultationFee} ج.م
              </p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-[11px] text-slate-500">
                الاستشارة (خلال {doctor.followUpDays} يوم)
              </p>
              <p className="text-lg font-extrabold text-[#1F2937] mt-1 tabular-nums">
                {doctor.followUpFee} ج.م
              </p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-[11px] text-slate-500">الدور الحالي بالعيادة</p>
              <p className="text-lg font-extrabold text-[#1F2937] mt-1 tabular-nums">
                #{clinic.currentNumber}
              </p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-[11px] text-slate-500">المنتظرون الآن</p>
              <p className="text-lg font-extrabold text-[#1F2937] mt-1 tabular-nums">
                {waitingCount} ({waitingCount * doctor.avgMinutesPerPatient} د)
              </p>
            </Card>
          </div>

          {/* Weekly Schedule Card */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#2563EB]" />
                <h2 className="text-sm font-extrabold text-[#1F2937]">
                  مواعيد العمل الأسبوعية
                </h2>
              </div>
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                {doctor.clinicPhone}
              </span>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {doctor.schedules.map((s) => (
                <div
                  key={s.day}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs"
                >
                  <span className="font-bold text-[#1F2937]">{s.day}</span>
                  <span className="text-slate-600 tabular-nums">{s.hours}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Interactive Map */}
          <ClinicMap
            clinicName={clinic.clinicName}
            address={doctor.address}
            lat={doctor.lat}
            lng={doctor.lng}
          />

          {/* Verified Reviews */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#1F2937]">
                تقييمات المرضى الموثقة
              </h2>
              <Badge variant="success">
                <UserCheck className="w-3.5 h-3.5" />
                <span>زيارات مؤكدة الحضور</span>
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {doctor.reviews.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">
                  لا توجد تقييمات نصية مضافة بعد.
                </p>
              ) : (
                doctor.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#1F2937]">
                        {rev.userName}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold tabular-nums">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {rev.overallRating}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sticky Booking Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <Card>
            <CardHeader>
              <h2 className="text-sm font-extrabold text-[#1F2937]">
                احجز دورك في العيادة
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {clinic.clinicName}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <label className="block font-bold text-[#1F2937]">
                  الحجز باسم المريض:
                </label>
                <select
                  value={selectedPerson}
                  onChange={(e) => setSelectedPerson(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-semibold focus:outline-none focus:border-[#2563EB]"
                >
                  <option value={patientName}>{patientName} (حسابي)</option>
                  {familyMembers.map((fm) => (
                    <option key={fm.id} value={fm.name}>
                      {fm.name} ({fm.relation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="font-bold text-[#1F2937]">نوع الزيارة:</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVisitType("consultation")}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                      visitType === "consultation"
                        ? "bg-[#2563EB] text-white border-[#2563EB]"
                        : "bg-[#F5F7FA] text-slate-700 border-slate-200"
                    }`}
                  >
                    كشف ({doctor.consultationFee} ج.م)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisitType("follow_up")}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                      visitType === "follow_up"
                        ? "bg-[#2563EB] text-white border-[#2563EB]"
                        : "bg-[#F5F7FA] text-slate-700 border-slate-200"
                    }`}
                  >
                    استشارة ({doctor.followUpFee} ج.م)
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">الدور المتوقع لك</span>
                  <span className="font-extrabold text-[#2563EB] tabular-nums">
                    #{clinic.lastIssuedNumber + 1}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">رسوم الكشف</span>
                  <span className="font-extrabold text-[#1F2937] tabular-nums">
                    {selectedFee} ج.م (الدفع في العيادة)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">متوسط مدة الكشف</span>
                  <span className="font-semibold text-slate-700 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {doctor.avgMinutesPerPatient} دقيقة
                  </span>
                </div>
              </div>

              <Button
                onClick={handleConfirmBooking}
                disabled={booking}
                className="w-full"
                size="lg"
              >
                {booking ? "جاري تأكيد الحجز..." : "تأكيد الحجز وإصدار رقم الدور"}
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
