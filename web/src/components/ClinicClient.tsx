"use client";

import { useState } from "react";
import {
  UserPlus,
  PauseCircle,
  PlayCircle,
  ArrowLeftCircle,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { AppointmentRecord, ClinicQueueSession } from "@/lib/types";

interface Props {
  initialClinics: Record<string, ClinicQueueSession>;
  initialAppointments: AppointmentRecord[];
}

export function ClinicClient({ initialClinics, initialAppointments }: Props) {
  const [clinicId, setClinicId] = useState("c1");
  const [clinics, setClinics] =
    useState<Record<string, ClinicQueueSession>>(initialClinics);
  const [appointments, setAppointments] =
    useState<AppointmentRecord[]>(initialAppointments);
  const [walkInName, setWalkInName] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadClinicData(targetClinic = clinicId) {
    const res = await fetch(`/api/queue`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setClinics(data.clinics);
      setAppointments(data.appointments);
    }
    void targetClinic;
  }

  async function runAction(payload: Record<string, string>) {
    setBusy(true);
    try {
      await fetch("/api/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, clinicId }),
      });
      await loadClinicData(clinicId);
    } finally {
      setBusy(false);
    }
  }

  const clinic = clinics[clinicId];
  const clinicAppointments = appointments.filter(
    (a) => a.clinicId === clinicId
  );
  const currentAppt = clinicAppointments.find(
    (a) => a.queueNumber === clinic?.currentNumber
  );
  const waitingCount = clinicAppointments.filter(
    (a) => a.status === "booked" || a.status === "checked_in"
  ).length;

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-lg font-extrabold text-[#1F2937]">
              بوابة السكرتارية — إدارة الطابور اللحظي
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              تحكم بضغطة زر في دور العيادة مع توحيد حجوزات التطبيق والحجز المباشر
            </p>
          </div>
          <select
            aria-label="اختيار العيادة"
            value={clinicId}
            onChange={(e) => setClinicId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs font-bold text-[#1F2937] focus:outline-none focus:border-[#2563EB]"
          >
            {Object.values(clinics).map((c) => (
              <option key={c.clinicId} value={c.clinicId}>
                {c.clinicName}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#F5F7FA] border border-slate-200 rounded-2xl p-4 text-center space-y-1">
            <p className="text-xs text-slate-500">الرقم الحالي داخل الكشف</p>
            <p className="text-4xl font-extrabold text-[#2563EB] tabular-nums">
              {clinic?.currentNumber ?? 0}
            </p>
            <p className="text-xs font-bold text-[#1F2937]">
              {currentAppt ? currentAppt.patientName : "لا يوجد مريض بالداخل"}
            </p>
          </div>

          <div className="bg-[#F5F7FA] border border-slate-200 rounded-2xl p-4 text-center space-y-1">
            <p className="text-xs text-slate-500">المنتظرون الآن</p>
            <p className="text-4xl font-extrabold text-[#1F2937] tabular-nums">
              {waitingCount}
            </p>
            <p
              className={`text-xs font-bold ${
                clinic?.paused ? "text-amber-600" : "text-emerald-700"
              }`}
            >
              {clinic?.paused ? "العيادة متوقفة مؤقتاً" : "العيادة تعمل الآن"}
            </p>
          </div>

          <div className="bg-[#F5F7FA] border border-slate-200 rounded-2xl p-4 flex flex-col justify-center gap-2.5">
            <Button
              variant="success"
              size="lg"
              onClick={() => runAction({ action: "next" })}
              disabled={busy}
              className="w-full"
            >
              <ArrowLeftCircle className="w-5 h-5" />
              <span>دخول المريض التالي</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => runAction({ action: "toggle_pause" })}
              disabled={busy}
              className="w-full"
            >
              {clinic?.paused ? (
                <>
                  <PlayCircle className="w-4 h-4 text-[#22C55E]" />
                  <span>استئناف العيادة</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-4 h-4 text-amber-500" />
                  <span>إيقاف مؤقت / استراحة</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 bg-[#F5F7FA] p-3.5 rounded-xl border border-slate-200">
          <input
            type="text"
            value={walkInName}
            onChange={(e) => setWalkInName(e.target.value)}
            placeholder="اسم مريض حضر للعيادة مباشرة أو حجز عبر الهاتف..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
          />
          <Button
            onClick={() => {
              const name =
                walkInName.trim() ||
                `مريض مباشر #${(clinic?.lastIssuedNumber ?? 0) + 1}`;
              setWalkInName("");
              runAction({
                action: "book",
                patientName: name,
                source: "walk_in",
              });
            }}
          >
            <UserPlus className="w-4 h-4" />
            <span>إصدار رقم دور مباشر</span>
          </Button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-right text-xs border-collapse">
            <thead className="bg-[#F5F7FA] text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 font-bold">الدور</th>
                <th className="py-3 px-3 font-bold">المريض</th>
                <th className="py-3 px-3 font-bold">المصدر</th>
                <th className="py-3 px-3 font-bold">الحالة</th>
                <th className="py-3 px-3 font-bold">تأكيد الحضور</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clinicAppointments.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-slate-500"
                  >
                    لا توجد حجوزات لهذه العيادة بعد.
                  </td>
                </tr>
              ) : (
                clinicAppointments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-extrabold tabular-nums text-[#1F2937]">
                      #{a.queueNumber}
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#1F2937]">
                      {a.patientName}
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {a.source === "app"
                        ? "تطبيق"
                        : a.source === "walk_in"
                        ? "مباشر"
                        : "هاتف"}
                    </td>
                    <td className="py-3 px-3 font-semibold">
                      {a.status === "completed" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                          <span>انتهى الكشف</span>
                        </span>
                      ) : a.status === "in_progress" ? (
                        <span className="text-[#2563EB] font-bold">
                          بالكشف الآن
                        </span>
                      ) : a.status === "checked_in" ? (
                        <span className="text-emerald-700">وصل العيادة</span>
                      ) : a.status === "cancelled" ? (
                        <span className="text-red-600">ملغي</span>
                      ) : (
                        <span className="text-slate-500">محجوز</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      {a.status === "booked" ? (
                        <button
                          onClick={() =>
                            runAction({
                              action: "check_in",
                              appointmentId: a.id,
                            })
                          }
                          className="px-3 py-1 rounded-lg bg-blue-50 text-[#2563EB] font-bold hover:bg-blue-100 transition"
                        >
                          تأكيد حضور
                        </button>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
