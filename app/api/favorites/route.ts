import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json([], { status: 200 });

  const { data } = await supabase
    .from("favorites")
    .select("vehicle_id")
    .eq("user_id", user.id);

  return NextResponse.json(data?.map((f) => f.vehicle_id) ?? []);
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { vehicle_id } = await req.json();
  const { error } = await supabase
    .from("favorites")
    .insert({ user_id: user.id, vehicle_id });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { vehicle_id } = await req.json();
  await supabase
    .from("favorites")
    .delete()
    .match({ user_id: user.id, vehicle_id });

  return NextResponse.json({ success: true });
}
