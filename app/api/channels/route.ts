import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";
import { extractChannelId, fetchChannelByHandle } from "@/lib/youtube";

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("channels")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { input } = body;

  if (!input) {
    return NextResponse.json({ error: "input alanı gerekli" }, { status: 400 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "YouTube API anahtarı yapılandırılmamış" }, { status: 500 });
  }

  const extracted = extractChannelId(input);
  if (!extracted) {
    return NextResponse.json({ error: "Geçersiz kanal linki veya ID" }, { status: 400 });
  }

  const channelInfo = await fetchChannelByHandle(extracted, apiKey);
  if (!channelInfo) {
    return NextResponse.json({ error: "Kanal bulunamadı" }, { status: 404 });
  }

  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from("channels")
    .select("id")
    .eq("channel_id", channelInfo.channelId)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Bu kanal zaten eklenmiş" }, { status: 409 });
  }

  const { data: channel, error: insertError } = await supabase
    .from("channels")
    .insert({
      channel_id: channelInfo.channelId,
      title: channelInfo.title,
      thumbnail_url: channelInfo.thumbnailUrl,
    })
    .select()
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  const today = new Date().toISOString().slice(0, 10);
  await supabase.from("channel_stats").upsert(
    {
      channel_id: channelInfo.channelId,
      date: today,
      total_views: channelInfo.totalViews,
      daily_diff: null,
    },
    { onConflict: "channel_id,date" }
  );

  return NextResponse.json(channel, { status: 201 });
}
