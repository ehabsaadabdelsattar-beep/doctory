"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, Send, AlertTriangle } from "lucide-react";
import type { DoctorProfile } from "@/lib/types";

interface ChatMessage {
  sender: "user" | "assistant";
  text: string;
  disclaimer?: string;
  isEmergency?: boolean;
  recommendedDoctor?: DoctorProfile | null;
}

const QUICK_SYMPTOMS = [
  "عندي ألم في الركبة وصعوبة في المشي من يومين",
  "عندي ألم في الحلق وسخونة خفيفة",
  "ألم في الضرس وحساسية من المشروبات الباردة",
  "ألم صدر حاد وضيق تنفس شديد",
];

export default function AssistantPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "assistant",
      text: "مرحباً محمد 👋 أنا مساعدك الطبي الذكي في دكتوري. اكتب الأعراض التي تشعر بها وسأوجهك للتخصص المناسب وأقرب طبيب متاح.",
      disclaimer:
        "⚠️ تنبيه طبي: المساعد الذكي يقدم إرشادات أولية فقط ولا يغني عن الكشف الطبي.",
    },
  ]);

  async function sendMessage(textToSend?: string) {
    const content = (textToSend ?? input).trim();
    if (!content || loading) return;

    if (!textToSend) setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: content }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/symptom-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: data.reply,
          disclaimer: data.disclaimer,
          isEmergency: data.isEmergency,
          recommendedDoctor: data.recommendedDoctor,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function quickBook(doc: DoctorProfile) {
    const res = await fetch("/api/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "book",
        clinicId: doc.clinicId,
        patientName: "محمد أحمد",
        source: "app",
      }),
    });
    if (res.ok) {
      router.push("/queue");
    }
  }

  return (
    <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold">المساعد الطبي الذكي</h1>
            <p className="text-xs text-slate-500">
              تحليل مبدئي للأعراض وتوجيه للتخصص المناسب
            </p>
          </div>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-lg bg-blue-50 text-[#2563EB] font-bold">
          AI Triage
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_SYMPTOMS.map((s) => (
          <button
            key={s}
            onClick={() => sendMessage(s)}
            className="text-xs px-3 py-1.5 rounded-full bg-[#F5F7FA] border border-slate-200 hover:border-[#2563EB] transition"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="space-y-3 bg-[#F5F7FA] border border-slate-200 rounded-2xl p-4 max-h-[420px] overflow-y-auto">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${
              m.sender === "user" ? "justify-start" : "justify-end"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-xs space-y-2.5 ${
                m.sender === "user"
                  ? "bg-[#2563EB] text-white"
                  : m.isEmergency
                  ? "bg-red-50 border border-red-300 text-red-900"
                  : "bg-white border border-slate-200 text-[#1F2937]"
              }`}
            >
              {m.isEmergency && (
                <div className="flex items-center gap-1.5 font-extrabold text-red-700">
                  <AlertTriangle className="w-4 h-4" />
                  <span>حالة تستدعي طوارئ فورية</span>
                </div>
              )}
              <p className="leading-relaxed whitespace-pre-line">{m.text}</p>
              {m.disclaimer && (
                <p className="text-[11px] opacity-75 border-t border-slate-200/60 pt-1.5">
                  {m.disclaimer}
                </p>
              )}
              {m.recommendedDoctor && (
                <div className="p-3 rounded-xl bg-[#F5F7FA] border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-[#1F2937]">
                      {m.recommendedDoctor.name}
                    </p>
                    <p className="text-slate-500">
                      {m.recommendedDoctor.specialty} •{" "}
                      {m.recommendedDoctor.area} •{" "}
                      {m.recommendedDoctor.consultationFee} ج.م
                    </p>
                  </div>
                  <button
                    onClick={() => quickBook(m.recommendedDoctor!)}
                    className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white font-bold shrink-0 hover:bg-blue-700"
                  >
                    احجز الآن
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="اكتب أعراضك هنا بالتفصيل..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#F5F7FA] border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          إرسال
        </button>
      </div>
    </div>
  );
}
