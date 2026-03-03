import { NextRequest, NextResponse } from "next/server";
import { extractChannelId, fetchChannelByHandle } from "@/lib/youtube";

export async function GET(request: NextRequest) {
  const input = request.nextUrl.searchParams.get("input");
  if (!input) {
    return NextResponse.json({ error: "input parametresi gerekli" }, { status: 400 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "YouTube API anahtarı yapılandırılmamış" }, { status: 500 });
  }

  const extracted = extractChannelId(input);
  if (!extracted) {
    return NextResponse.json({ error: "Geçersiz kanal linki veya ID" }, { status: 400 });
  }

  const channel = await fetchChannelByHandle(extracted, apiKey);
  if (!channel) {
    return NextResponse.json({ error: "Kanal bulunamadı" }, { status: 404 });
  }

  return NextResponse.json(channel);
}
