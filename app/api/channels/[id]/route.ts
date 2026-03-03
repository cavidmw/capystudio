import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServiceClient();

  const { error: statsError } = await supabase
    .from("channel_stats")
    .delete()
    .eq("channel_id", id);

  if (statsError) {
    return NextResponse.json({ error: statsError.message }, { status: 500 });
  }

  const { error } = await supabase
    .from("channels")
    .delete()
    .eq("channel_id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("channel_stats")
    .select("*")
    .eq("channel_id", id)
    .not("daily_diff", "is", null)
    .order("date", { ascending: true })
    .limit(30);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
