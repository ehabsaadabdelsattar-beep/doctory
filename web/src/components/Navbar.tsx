"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Stethoscope, Clock, Bot, ClipboardList } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "الرئيسية والأطباء", icon: Stethoscope },
  { href: "/queue", label: "مواعيدي والدور", icon: Clock },
  { href: "/assistant", label: "المساعد الذكي", icon: Bot },
  { href: "/clinic", label: "لوحة السكرتارية", icon: ClipboardList },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center font-extrabold text-lg shadow-sm">
            د
          </div>
          <div>
            <p className="font-bold text-base leading-tight text-[#1F2937]">
              دكتوري{" "}
              <span className="text-xs font-medium text-slate-500">Doctory</span>
            </p>
            <p className="text-xs text-slate-500">طبيبك.. أقرب إليك</p>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  active
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
