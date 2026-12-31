"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Stethoscope, LogIn, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DoctoryLogo } from "@/components/DoctoryLogo";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"patient" | "doctor">("patient");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [area, setArea] = useState("القاهرة — مدينة نصر");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "register" && role === "doctor") {
      router.push("/doctor/register");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          role,
          fullName,
          phone,
          email,
          area,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر تسجيل الدخول");
        return;
      }

      if (role === "doctor") {
        router.push("/clinic");
      } else {
        router.push("/profile");
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-4">
      <Card>
        <CardHeader className="text-center space-y-3">
          <div className="flex justify-center">
            <DoctoryLogo className="w-12 h-12" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-[#1F2937]">
              {mode === "login" ? "تسجيل الدخول إلى دكتوري" : "إنشاء حساب جديد"}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              اختر نوع الحساب (مريض / طبيب) للمتابعة
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-[#F5F7FA] p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`py-2 rounded-lg text-xs font-bold transition ${
                mode === "login"
                  ? "bg-white text-[#2563EB] border border-slate-200"
                  : "text-slate-600"
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`py-2 rounded-lg text-xs font-bold transition ${
                mode === "register"
                  ? "bg-white text-[#2563EB] border border-slate-200"
                  : "text-slate-600"
              }`}
            >
              إنشاء حساب جديد
            </button>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Role Selector */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole("patient")}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 font-bold transition ${
                  role === "patient"
                    ? "bg-blue-50 border-[#2563EB] text-[#2563EB]"
                    : "bg-[#F5F7FA] border-slate-200 text-slate-600"
                }`}
              >
                <User className="w-5 h-5" />
                <span>حساب عميل / مريض</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("doctor")}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 font-bold transition ${
                  role === "doctor"
                    ? "bg-blue-50 border-[#2563EB] text-[#2563EB]"
                    : "bg-[#F5F7FA] border-slate-200 text-slate-600"
                }`}
              >
                <Stethoscope className="w-5 h-5" />
                <span>حساب طبيب</span>
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-bold">
                {error}
              </div>
            )}

            {mode === "register" && role === "doctor" ? (
              <div className="p-4 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-2 text-center">
                <p className="font-bold text-[#1F2937]">
                  تسجيل الطبيب والعيادة مع تحديد الموقع على الخريطة
                </p>
                <p className="text-slate-500">
                  ستنتقل مباشرة لنموذج إضافة بيانات التخصص، الكشف، وموقع العيادة.
                </p>
              </div>
            ) : (
              <>
                {mode === "register" && (
                  <label className="block space-y-1.5 font-bold text-[#1F2937]">
                    <span>الاسم الكامل *</span>
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: محمد أحمد"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                    />
                  </label>
                )}

                <label className="block space-y-1.5 font-bold text-[#1F2937]">
                  <span>رقم الهاتف *</span>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01001234567"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>

                {mode === "register" && (
                  <>
                    <label className="block space-y-1.5 font-bold text-[#1F2937]">
                      <span>البريد الإلكتروني</span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                      />
                    </label>
                    <label className="block space-y-1.5 font-bold text-[#1F2937]">
                      <span>المنطقة</span>
                      <input
                        type="text"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                      />
                    </label>
                  </>
                )}

                <label className="block space-y-1.5 font-bold text-[#1F2937]">
                  <span>كلمة المرور *</span>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 font-normal focus:bg-white focus:outline-none focus:border-[#2563EB]"
                  />
                </label>
              </>
            )}

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {mode === "login" ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? "جاري الدخول..." : "دخول"}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {role === "doctor"
                      ? "متابعة تسجيل الطبيب والعيادة"
                      : loading
                      ? "جاري إنشاء الحساب..."
                      : "إنشاء الحساب"}
                  </span>
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
