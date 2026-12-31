import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

export async function GET() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { connected: false, mode: "memory", reason: "Missing Supabase env vars" },
      { status: 200 }
    );
  }

  const { error } = await supabase.from("doctors").select("id").limit(1);
  if (error) {
    return NextResponse.json(
      {
        connected: false,
        mode: "memory_fallback",
        code: error.code,
        message: error.message,
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    connected: true,
    mode: "supabase_live",
  });
}
