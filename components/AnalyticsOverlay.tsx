"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Channel, ChannelStat } from "@/lib/supabase";

type Props = {
  channel: Channel;
  onClose: () => void;
};

type ChartPoint = {
  date: string;
  displayDate: string;
  views: number;
  fullDate: string;
};

function formatTurkishDate(dateStr: string): string {
  const months = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
  ];
  const [year, month, day] = dateStr.split("-").map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

function formatShortDate(dateStr: string): string {
  const months = [
    "Oca", "Şub", "Mar", "Nis", "May", "Haz",
    "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara",
  ];
  const [, month, day] = dateStr.split("-").map(Number);
  return `${day} ${months[month - 1]}`;
}

function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}Mn`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}B`;
  return n.toLocaleString("tr-TR");
}

type CustomTooltipProps = {
  active?: boolean;
  payload?: Array<{ value: number; payload: ChartPoint }>;
  label?: string;
};

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  const value = payload[0].value;

  return (
    <div className="glass rounded-xl px-4 py-3 shadow-2xl shadow-black/60 border border-white/10 pointer-events-none">
      <p className="text-white/50 text-xs mb-1">{point.fullDate}</p>
      <p className="text-[#3ea6ff] font-semibold text-base">
        {value >= 0 ? "+" : ""}
        {value.toLocaleString("tr-TR")} izlenme
      </p>
    </div>
  );
}

type CustomDotProps = {
  cx?: number;
  cy?: number;
  payload?: ChartPoint;
  activeIndex?: number;
  index?: number;
};

function CustomActiveDot({ cx, cy }: CustomDotProps) {
  if (!cx || !cy) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={5} fill="#3ea6ff" stroke="#080808" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={9} fill="#3ea6ff" fillOpacity={0.2} />
    </g>
  );
}

export default function AnalyticsOverlay({ channel, onClose }: Props) {
  const [stats, setStats] = useState<ChannelStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/channels/${channel.channel_id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Veri alınamadı");
      setStats(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [channel.channel_id]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const chartData: ChartPoint[] = stats.map((s) => ({
    date: s.date,
    displayDate: formatShortDate(s.date),
    views: s.daily_diff ?? 0,
    fullDate: formatTurkishDate(s.date),
  }));

  const maxViews = chartData.length
    ? Math.max(...chartData.map((d) => d.views))
    : 0;
  const totalPeriod = chartData.reduce((acc, d) => acc + d.views, 0);
  const avgViews = chartData.length
    ? Math.round(totalPeriod / chartData.length)
    : 0;

  const activePoint =
    activeIndex !== null ? chartData[activeIndex] : null;

  return (
    <div className="fixed inset-0 z-50 bg-[#080808] animate-overlayIn flex flex-col">
      <div className="flex items-center gap-4 px-6 py-4 border-b border-white/5">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass glass-hover text-white/60 hover:text-white text-sm transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Geri
        </button>

        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Image
            src={channel.thumbnail_url}
            alt={channel.title}
            width={36}
            height={36}
            className="rounded-full object-cover ring-2 ring-white/10 flex-shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-white font-semibold text-base truncate leading-tight">
              {channel.title}
            </h1>
            <a
              href={`https://youtube.com/channel/${channel.channel_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/30 text-xs hover:text-yt-blue transition-colors truncate block"
            >
              youtube.com/channel/{channel.channel_id}
            </a>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Stats cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="glass rounded-xl p-4">
              <p className="text-white/40 text-xs uppercase tracking-wide mb-1">
                Dönem Toplamı
              </p>
              <p className="text-white font-semibold text-xl">
                {totalPeriod.toLocaleString("tr-TR")}
              </p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-white/40 text-xs uppercase tracking-wide mb-1">
                Günlük Ortalama
              </p>
              <p className="text-white font-semibold text-xl">
                {avgViews.toLocaleString("tr-TR")}
              </p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-white/40 text-xs uppercase tracking-wide mb-1">
                En Yüksek Gün
              </p>
              <p className="text-white font-semibold text-xl">
                {maxViews.toLocaleString("tr-TR")}
              </p>
            </div>
          </div>

          {/* Chart area */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-white font-medium text-sm">Günlük İzlenme</h2>
                {activePoint ? (
                  <p className="text-yt-blue text-xs mt-0.5">
                    {activePoint.fullDate} —{" "}
                    <span className="font-semibold">
                      {activePoint.views >= 0 ? "+" : ""}
                      {activePoint.views.toLocaleString("tr-TR")}
                    </span>
                  </p>
                ) : (
                  <p className="text-white/30 text-xs mt-0.5">
                    Son {chartData.length} gün
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#3ea6ff]" />
                <span className="text-white/40 text-xs">İzlenme</span>
              </div>
            </div>

            {loading && (
              <div className="h-64 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-2 border-yt-blue/30 border-t-yt-blue rounded-full animate-spin" />
                  <p className="text-white/30 text-sm">Veriler yükleniyor...</p>
                </div>
              </div>
            )}

            {!loading && error && (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-red-400/70 text-sm mb-3">{error}</p>
                  <button
                    onClick={fetchStats}
                    className="px-4 py-2 rounded-lg btn-primary text-sm"
                  >
                    Tekrar Dene
                  </button>
                </div>
              </div>
            )}

            {!loading && !error && chartData.length === 0 && (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full glass flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </div>
                  <p className="text-white/50 text-sm font-medium">Henüz veri yok</p>
                  <p className="text-white/25 text-xs mt-1">
                    İlk veri yarın gece 23:55&apos;te toplanacak
                  </p>
                </div>
              </div>
            )}

            {!loading && !error && chartData.length > 0 && (
              <div className="mt-4">
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    onMouseMove={(e) => {
                      if (e.activeTooltipIndex !== undefined) {
                        setActiveIndex(e.activeTooltipIndex);
                      }
                    }}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    <defs>
                      <linearGradient id="ytBlueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3ea6ff" stopOpacity={0.35} />
                        <stop offset="60%" stopColor="#3ea6ff" stopOpacity={0.08} />
                        <stop offset="100%" stopColor="#3ea6ff" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.04)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="displayDate"
                      tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={formatViews}
                      width={52}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{
                        stroke: "rgba(62,166,255,0.3)",
                        strokeWidth: 1,
                        strokeDasharray: "4 4",
                      }}
                    />
                    {activeIndex !== null && (
                      <ReferenceLine
                        x={chartData[activeIndex]?.displayDate}
                        stroke="rgba(62,166,255,0.4)"
                        strokeWidth={1}
                      />
                    )}
                    <Area
                      type="monotone"
                      dataKey="views"
                      stroke="#3ea6ff"
                      strokeWidth={2.5}
                      fill="url(#ytBlueGradient)"
                      dot={false}
                      activeDot={<CustomActiveDot />}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
