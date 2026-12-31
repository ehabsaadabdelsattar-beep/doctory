"use client";

import { useEffect, useState } from "react";
import { UserPlus, PauseCircle, PlayCircle, ArrowLeftCircle } from "lucide-react";
import type { AppointmentRecord, ClinicQueueSession } from "@/lib/types";

export default function ClinicPanelPage() {
  const [clinicId, setClinicId] = useState("c1");
  const [clinics, setClinics] = useState<Record<string, ClinicQueueSession>>({});
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [walkInName, setWalkInName] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadClinicData(targetClinic = clinicId) {
    const res = await fetch(`/api/queue?clinicId=${targetClinic}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setClinics(data.clinics);
      setAppointments(data.appointments);
    }
  }

  useEffect(() => {
    loadClinicData(clinicId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinicId]);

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
  const currentAppt = appointments.find(
    (a) => a.queueNumber === clinic?.currentNumber
  );
  const waitingCount = appointments.filter(
    (a) => a.status === "booked" || a.status === "checked_in"
  ).length;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-lg font-extrabold">
              لوحة السكرتارية — التحكم في الدور
            </h1>
            <p className="text-xs text-slate-500">
              شاشة بضغطة زر واحدة لإدارة طابور العيادة (أونلاين + مباشر + تليفون)
            </p>
          </div>
          <select
            value={clinicId}
            onChange={(e) => setClinicId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs font-bold"
          >
            {Object.values(clinics).map((c) => (
              <option key={c.clinicId} value={c.clinicId}>
                {c.clinicName}
              </option>
            ))}
          </select>
        </div>

        {/* KPI & 1-Tap Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#F5F7FA] border border-slate-200 rounded-2xl p-4 text-center space-y-1">
            <p className="text-xs text-slate-500">الرقم الحالي داخل الكشف</p>
            <p className="text-4xl font-extrabold text-[#2563EB] tabular-nums">
              {clinic?.currentNumber ?? 0}
            </p>
            <p className="text-xs font-bold">
              {currentAppt ? currentAppt.patientName : "لا يوجد مريض بالداخل"}
            </p>
          </div>

          <div className="bg-[#F5F7FA] border border-slate-200 rounded-2xl p-4 text-center space-y-1">
            <p className="text-xs text-slate-500">المنتظرون الآن</p>
            <p className="text-4xl font-extrabold tabular-nums">
              {waitingCount}
            </p>
            <p
              className={`text-xs font-bold ${
                clinic?.paused ? "text-amber-600" : "text-[#15803D]"
              }`}
            >
              {clinic?.paused ? "العيادة متوقفة مؤقتاً" : "العيادة شغالة الآن"}
            </p>
          </div>

          <div className="bg-[#F5F7FA] border border-slate-200 rounded-2xl p-4 flex flex-col justify-center gap-2.5">
            <button
              onClick={() => runAction({ action: "next" })}
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#22C55E] text-white font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-green-600 transition"
            >
              <ArrowLeftCircle className="w-5 h-5" />
              دخول المريض التالي
            </button>
            <button
              onClick={() => runAction({ action: "toggle_pause" })}
              disabled={busy}
              className="w-full py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              {clinic?.paused ? (
                <>
                  <PlayCircle className="w-4 h-4 text-[#22C55E]" />
                  استئناف العيادة
                </>
              ) : (
                <>
                  <PauseCircle className="w-4 h-4 text-amber-500" />
                  إيقاف مؤقت / استراحة
                </>
              )}
            </button>
          </div>
        </div>

        {/* Walk-in Quick Add */}
        <div className="flex flex-col sm:flex-row gap-2 bg-[#F5F7FA] p-3 rounded-xl border border-slate-200">
          <input
            type="text"
            value={walkInName}
            onChange={(e) => setWalkInName(e.target.value)}
            placeholder="اسم مريض حضر للعيادة مباشرة أو حجز بالتليفون..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs"
          />
          <button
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
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            إصدار رقم دور مباشر
          </button>
        </div>

        {/* Queue Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 px-2">الدور</th>
                <th className="py-2.5 px-2">المريض</th>
                <th className="py-2.5 px-2">المصدر</th>
                <th className="py-2.5 px-2">الحالة</th>
                <th className="py-2.5 px-2">تأكيد الحضور</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id} className="border-b border-slate-100">
                  <td className="py-2.5 px-2 font-extrabold tabular-nums">
                    #{a.queueNumber}
                  </td>
                  <td className="py-2.5 px-2 font-semibold">{a.patientName}</td>
                  <td className="py-2.5 px-2 text-slate-500">
                    {a.source === "app"
                      ? "تطبيق"
                      : a.source === "walk_in"
                      ? "مباشر"
                      : "تليفون"}
                  </td>
                  <td className="py-2.5 px-2 font-semibold">
                    {a.status === "completed" ? (
                      <span className="text-[#15803D]">انتهى الكشف ✓</span>
                    ) : a.status === "in_progress" ? (
                      <span className="text-[#2563EB]">بالكشف الآن</span>
                    ) : a.status === "checked_in" ? (
                      <span className="text-[#15803D]">وصل العيادة</span>
                    ) : (
                      <span className="text-slate-500">محجوز</span>
                    )}
                  </td>
                  <td className="py-2.5 px-2">
                    {a.status === "booked" ? (
                      <button
                        onClick={() =>
                          runAction({
                            action: "check_in",
                            appointmentId: a.id,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#2563EB] font-bold"
                      >
                        تأكيد حضور
                      </button>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
