"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Stethoscope,
  Clock,
  Bot,
  ClipboardList,
  User,
  UserPlus,
  LogIn,
} from "lucide-react";
import { DoctoryLogo } from "@/components/DoctoryLogo";

const NAV_ITEMS = [
  { href: "/", label: "الأطباء والحجز", icon: Stethoscope },
  { href: "/queue", label: "مواعيدي والدور", icon: Clock },
  { href: "/assistant", label: "المساعد الطبي", icon: Bot },
  { href: "/profile", label: "حسابي", icon: User },
  { href: "/clinic", label: "بوابة السكرتارية", icon: ClipboardList },
  { href: "/doctor/register", label: "انضم كطبيب", icon: UserPlus },
  { href: "/auth", label: "دخول / تسجيل", icon: LogIn },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" prefetch={true} className="flex items-center gap-3 shrink-0">
          <DoctoryLogo className="w-10 h-10 shrink-0" />
          <div className="leading-tight">
            <div className="flex items-baseline gap-1.5">
              <span className="font-extrabold text-base text-[#1F2937]">
                دكتوري
              </span>
              <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Doctory
              </span>
            </div>
            <p className="text-[11px] text-slate-500">طبيبك.. أقرب إليك</p>
          </div>
        </Link>

        <nav
          aria-label="التنقل الرئيسي"
          className="flex items-center gap-1 bg-[#F5F7FA] p-1 rounded-xl border border-slate-200 overflow-x-auto whitespace-nowrap"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? "bg-white text-[#2563EB] border border-slate-200"
                    : "text-slate-600 hover:text-[#1F2937] hover:bg-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
