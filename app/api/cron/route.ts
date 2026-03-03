import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";
import { fetchChannelsById } from "@/lib/youtube";

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "YouTube API anahtarı eksik" }, { status: 500 });
  }

  const supabase = createServiceClient();

  const { data: channels, error: chErr } = await supabase
    .from("channels")
    .select("channel_id");

  if (chErr || !channels || channels.length === 0) {
    return NextResponse.json({ message: "Takip edilen kanal yok", updated: 0 });
  }

  const channelIds = channels.map((c: { channel_id: string }) => c.channel_id);
  const ytData = await fetchChannelsById(channelIds, apiKey);

  const today = new Date().toISOString().slice(0, 10);
  let updated = 0;
  const errors: string[] = [];

  for (const yt of ytData) {
    try {
      const { data: yesterday } = await supabase
        .from("channel_stats")
        .select("total_views")
        .eq("channel_id", yt.channelId)
        .lt("date", today)
        .order("date", { ascending: false })
        .limit(1)
        .single();

      const dailyDiff = yesterday
        ? yt.totalViews - yesterday.total_views
        : null;

      const { error } = await supabase.from("channel_stats").upsert(
        {
          channel_id: yt.channelId,
          date: today,
          total_views: yt.totalViews,
          daily_diff: dailyDiff,
        },
        { onConflict: "channel_id,date" }
      );

      if (error) {
        errors.push(`${yt.channelId}: ${error.message}`);
      } else {
        updated++;
      }
    } catch (e) {
      errors.push(`${yt.channelId}: ${String(e)}`);
    }
  }

  return NextResponse.json({
    message: "Tamamlandı",
    updated,
    errors: errors.length > 0 ? errors : undefined,
  });
}
