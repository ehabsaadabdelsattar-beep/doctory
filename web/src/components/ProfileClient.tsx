"use client";

import { useState } from "react";
import Link from "next/link";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Users,
  Plus,
  CalendarCheck,
  ChevronLeft,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type {
  AppointmentRecord,
  ClinicQueueSession,
  DoctorProfile,
  PatientAccount,
} from "@/lib/types";

interface Props {
  initialPatient: PatientAccount;
  initialAppointments: AppointmentRecord[];
  initialDoctors: DoctorProfile[];
  initialClinics: Record<string, ClinicQueueSession>;
}

export function ProfileClient({
  initialPatient,
  initialAppointments,
  initialDoctors,
  initialClinics,
}: Props) {
  const [patient, setPatient] = useState<PatientAccount>(initialPatient);
  const [appointments, setAppointments] =
    useState<AppointmentRecord[]>(initialAppointments);

  const [newName, setNewName] = useState("");
  const [newRelation, setNewRelation] = useState("ابن");
  const [newAge, setNewAge] = useState("");
  const [adding, setAdding] = useState(false);

  async function refreshProfile() {
    const res = await fetch("/api/patient", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setPatient(data.patient);
      setAppointments(data.appointments);
    }
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newAge) return;
    setAdding(true);
    try {
      const res = await fetch("/api/patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          relation: newRelation,
          age: Number(newAge),
        }),
      });
      if (res.ok) {
        setNewName("");
        setNewAge("");
        await refreshProfile();
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <User className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h1 className="text-lg font-extrabold text-[#1F2937]">
                {patient.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                  {patient.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                  {patient.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                  {patient.area}
                </span>
              </div>
            </div>
          </div>
          <Badge variant="success">حساب مريض موثق</Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-sm font-extrabold text-[#1F2937]">
              أفراد العائلة (للحجز بأسمائهم)
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {patient.familyMembers.length} أفراد مسجلين
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {patient.familyMembers.map((fm) => (
              <div
                key={fm.id}
                className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-extrabold text-[#1F2937]">
                    {fm.name}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    صلة القرابة: {fm.relation}
                  </p>
                </div>
                <Badge>{fm.age} سنة</Badge>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddMember}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-3 border-t border-slate-100"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="الاسم الكامل"
              className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs focus:bg-white focus:outline-none focus:border-[#2563EB]"
            />
            <select
              value={newRelation}
              onChange={(e) => setNewRelation(e.target.value)}
              className="sm:col-span-3 px-3 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs font-semibold"
            >
              <option value="الوالد">الوالد</option>
              <option value="الوالدة">الوالدة</option>
              <option value="الزوجة">الزوجة</option>
              <option value="ابن">ابن</option>
              <option value="ابنة">ابنة</option>
            </select>
            <input
              type="number"
              min={1}
              max={120}
              value={newAge}
              onChange={(e) => setNewAge(e.target.value)}
              placeholder="العمر"
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs focus:bg-white focus:outline-none focus:border-[#2563EB]"
            />
            <Button
              type="submit"
              disabled={adding}
              className="sm:col-span-2"
              size="sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-sm font-extrabold text-[#1F2937]">
              سجل الحجوزات والزيارات
            </h2>
          </div>
          <Link
            href="/queue"
            className="text-xs font-bold text-[#2563EB] inline-flex items-center gap-1 hover:underline"
          >
            <span>إدارة ومتابعة الدور</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {appointments.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">
              لا توجد حجوزات مسجلة بعد.
            </p>
          ) : (
            appointments
              .slice()
              .reverse()
              .map((appt) => {
                const doc = initialDoctors.find((d) => d.id === appt.doctorId);
                const clinic = initialClinics[appt.clinicId];
                return (
                  <div
                    key={appt.id}
                    className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-[#1F2937]">
                        {doc?.name || "طبيب"} — دور #{appt.queueNumber}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        {clinic?.clinicName} • المريض: {appt.patientName} •{" "}
                        {appt.feeAtBooking} ج.م
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          appt.status === "completed"
                            ? "success"
                            : appt.status === "cancelled"
                            ? "danger"
                            : "primary"
                        }
                      >
                        {appt.status === "completed"
                          ? "مكتمل"
                          : appt.status === "cancelled"
                          ? "ملغي"
                          : appt.status === "in_progress"
                          ? "بالكشف الآن"
                          : "في الانتظار"}
                      </Badge>
                      <Link
                        href="/queue"
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-[#2563EB] hover:border-[#2563EB]"
                      >
                        تفاصيل الحجز
                      </Link>
                    </div>
                  </div>
                );
              })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
