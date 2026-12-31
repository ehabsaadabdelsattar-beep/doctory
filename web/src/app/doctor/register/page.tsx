"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, LocateFixed, Stethoscope, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const AREA_PRESETS: Record<string, { lat: number; lng: number }> = {
  "مدينة نصر": { lat: 30.0561, lng: 31.3396 },
  الدقي: { lat: 30.0389, lng: 31.2131 },
  المعادي: { lat: 29.9602, lng: 31.2569 },
  "مصر الجديدة": { lat: 30.0866, lng: 31.3225 },
  "التجمع الخامس": { lat: 30.0074, lng: 31.4913 },
};

export default function DoctorRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [specialty, setSpecialty] = useState("عظام");
  const [area, setArea] = useState("مدينة نصر");
  const [address, setAddress] = useState("");
  const [clinicPhone, setClinicPhone] = useState("");
  const [consultationFee, setConsultationFee] = useState("350");
  const [followUpFee, setFollowUpFee] = useState("100");
  const [yearsExperience, setYearsExperience] = useState("8");
  const [bio, setBio] = useState("");
  const [lat, setLat] = useState(30.0561);
  const [lng, setLng] = useState(31.3396);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleAreaChange(nextArea: string) {
    setArea(nextArea);
    const preset = AREA_PRESETS[nextArea];
    if (preset) {
      setLat(preset.lat);
      setLng(preset.lng);
    }
  }

  function detectClinicGps() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setLat(Number(pos.coords.latitude.toFixed(5)));
      setLng(Number(pos.coords.longitude.toFixed(5)));
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          title,
          specialty,
          area,
          address,
          clinicPhone,
          consultationFee: Number(consultationFee),
          followUpFee: Number(followUpFee),
          yearsExperience: Number(yearsExperience),
          bio,
          lat,
          lng,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إنشاء الملف الطبي");
        return;
      }
      router.push(`/doctors/${data.doctor.id}`);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const delta = 0.008;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#1F2937]">
                تسجيل طبيب وعيادة جديدة
              </h1>
              <p className="text-xs text-slate-500">
                أضف بياناتك المهنية وحدد موقع العيادة على الخريطة ليظهر للمرضى فوراً
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <label className="block space-y-1.5 font-bold text-[#1F2937]">
                <span>اسم الطبيب بالكامل *</span>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: د. طارق المنشاوي"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                />
              </label>

              <label className="block space-y-1.5 font-bold text-[#1F2937]">
                <span>التخصص الطبي *</span>
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-semibold focus:bg-white focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="عظام">عظام</option>
                  <option value="باطنة">باطنة</option>
                  <option value="أطفال">أطفال</option>
                  <option value="نساء وتوليد">نساء وتوليد</option>
                  <option value="أسنان">أسنان</option>
                  <option value="جلدية">جلدية</option>
                </select>
              </label>

              <label className="block space-y-1.5 font-bold text-[#1F2937]">
                <span>اللقب / الدرجة العلمية</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: استشاري جراحة العظام"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                />
              </label>

              <label className="block space-y-1.5 font-bold text-[#1F2937]">
                <span>سنوات الخبرة</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                />
              </label>

              <label className="block space-y-1.5 font-bold text-[#1F2937]">
                <span>سعر الكشف (ج.م) *</span>
                <input
                  required
                  type="number"
                  min={50}
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                />
              </label>

              <label className="block space-y-1.5 font-bold text-[#1F2937]">
                <span>سعر الاستشارة (ج.م)</span>
                <input
                  type="number"
                  min={0}
                  value={followUpFee}
                  onChange={(e) => setFollowUpFee(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                />
              </label>

              <label className="block space-y-1.5 font-bold text-[#1F2937]">
                <span>المنطقة *</span>
                <select
                  value={area}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-semibold focus:bg-white focus:outline-none focus:border-[#2563EB]"
                >
                  {Object.keys(AREA_PRESETS).map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 font-bold text-[#1F2937]">
                <span>هاتف العيادة</span>
                <input
                  type="text"
                  value={clinicPhone}
                  onChange={(e) => setClinicPhone(e.target.value)}
                  placeholder="0222000000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-bold text-[#1F2937]">
              <span>العنوان التفصيلي للعيادة *</span>
              <input
                required
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="الشارع، رقم العقار، الدور، أقرب علامة مميزة"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-bold text-[#1F2937]">
              <span>نبذة مختصرة عن الطبيب</span>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="التخصص الدقيق، الشهادات، والخدمات المقدمة..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
              />
            </label>

            {/* Map Location Picker Section */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-4 bg-[#F5F7FA] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#1F2937]">
                  <MapPin className="w-4 h-4 text-[#2563EB]" />
                  <span>تحديد موقع العيادة على الخريطة</span>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={detectClinicGps}
                >
                  <LocateFixed className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>استخدام موقعي الحالي (GPS)</span>
                </Button>
              </div>

              <div className="p-3 grid grid-cols-2 gap-3 text-xs border-b border-slate-200 bg-white">
                <label className="block space-y-1 font-semibold">
                  <span>خط العرض (Latitude)</span>
                  <input
                    type="number"
                    step="0.00001"
                    value={lat}
                    onChange={(e) => setLat(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#F5F7FA] border border-slate-200 tabular-nums"
                  />
                </label>
                <label className="block space-y-1 font-semibold">
                  <span>خط الطول (Longitude)</span>
                  <input
                    type="number"
                    step="0.00001"
                    value={lng}
                    onChange={(e) => setLng(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#F5F7FA] border border-slate-200 tabular-nums"
                  />
                </label>
              </div>

              <div className="w-full h-56 bg-[#F5F7FA]">
                <iframe
                  title="معاينة موقع العيادة"
                  src={mapUrl}
                  className="w-full h-full border-0"
                />
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="w-full" size="lg">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {submitting
                  ? "جاري إنشاء الملف الطبي..."
                  : "نشر ملف الطبيب والعيادة"}
              </span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
