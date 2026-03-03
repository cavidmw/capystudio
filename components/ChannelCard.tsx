"use client";

import Image from "next/image";
import { Channel } from "@/lib/supabase";

type Props = {
  channel: Channel;
  onClick: () => void;
  onDelete: (channelId: string) => void;
};

export default function ChannelCard({ channel, onClick, onDelete }: Props) {
  function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (confirm(`"${channel.title}" kanalını silmek istiyor musunuz?`)) {
      onDelete(channel.channel_id);
    }
  }

  const addedDate = new Date(channel.created_at).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      onClick={onClick}
      className="glass glass-hover rounded-2xl p-4 cursor-pointer relative group animate-fadeIn"
    >
      <button
        onClick={handleDelete}
        className="absolute top-3 right-3 w-7 h-7 rounded-full bg-red-500/0 hover:bg-red-500/20 flex items-center justify-center text-white/0 group-hover:text-white/40 hover:!text-red-400 transition-all text-sm z-10"
        title="Kanalı sil"
      >
        ✕
      </button>

      <div className="flex items-center gap-3">
        <div className="relative">
          <Image
            src={channel.thumbnail_url}
            alt={channel.title}
            width={52}
            height={52}
            className="rounded-full object-cover ring-2 ring-white/5"
          />
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#3ea6ff]/80 ring-2 ring-[#080808]" />
        </div>

        <div className="flex-1 min-w-0 pr-6">
          <h3 className="text-white font-medium text-sm truncate leading-tight">
            {channel.title}
          </h3>
          <p className="text-white/35 text-xs mt-0.5 truncate">
            Eklendi: {addedDate}
          </p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
        <span className="text-white/30 text-xs">Analiz için tıkla</span>
        <svg
          className="w-4 h-4 text-white/20 group-hover:text-yt-blue transition-colors"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
    </div>
  );
}
