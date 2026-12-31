"use client";

import { useState } from "react";
import { MapPin, Navigation, ExternalLink, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ClinicMapProps {
  clinicName: string;
  address: string;
  lat: number;
  lng: number;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

export function ClinicMap({ clinicName, address, lat, lng }: ClinicMapProps) {
  const [userDistance, setUserDistance] = useState<string | null>(null);
  const [locError, setLocError] = useState<string | null>(null);

  const delta = 0.008;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  const googleDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  function detectMyDistance() {
    setLocError(null);
    if (!navigator.geolocation) {
      setLocError("المتصفح لا يدعم تحديد الموقع");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const km = haversineKm(
          pos.coords.latitude,
          pos.coords.longitude,
          lat,
          lng
        );
        setUserDistance(km);
      },
      () => {
        setLocError("تعذر الوصول لموقعك الحالي، تأكد من السماح للمتصفح");
      }
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#1F2937]">
            <MapPin className="w-4 h-4 text-[#2563EB]" />
            <span>موقع العيادة على الخريطة</span>
          </div>
          <p className="text-xs text-slate-500">
            {clinicName} — {address}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={detectMyDistance}
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>احسب المسافة من موقعي</span>
          </Button>
          <a
            href={googleDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>تتبع المسار عبر Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {(userDistance || locError) && (
        <div className="px-4 py-2 bg-[#F5F7FA] border-b border-slate-200 text-xs">
          {userDistance ? (
            <span className="font-bold text-[#2563EB]">
              المسافة التقريبية من موقعك الحالي إلى العيادة: {userDistance} كم
            </span>
          ) : (
            <span className="text-slate-600">{locError}</span>
          )}
        </div>
      )}

      <div className="w-full h-64 bg-[#F5F7FA]">
        <iframe
          title={`خريطة موقع ${clinicName}`}
          src={osmEmbedUrl}
          className="w-full h-full border-0"
          loading="lazy"
        />
      </div>
    </div>
  );
}
