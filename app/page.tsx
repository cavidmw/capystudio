"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { Channel } from "@/lib/supabase";
import ChannelCard from "@/components/ChannelCard";
import AddChannelModal from "@/components/AddChannelModal";
import AnalyticsOverlay from "@/components/AnalyticsOverlay";

const StarBackground = dynamic(() => import("@/components/StarBackground"), {
  ssr: false,
});

export default function HomePage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);

  const fetchChannels = useCallback(async () => {
    try {
      const res = await fetch("/api/channels");
      if (res.ok) {
        const data = await res.json();
        setChannels(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  async function handleDelete(channelId: string) {
    const res = await fetch(`/api/channels/${channelId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setChannels((prev) => prev.filter((c) => c.channel_id !== channelId));
    }
  }

  return (
    <div className="min-h-screen bg-[#080808] relative">
      <StarBackground />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#3ea6ff]/20 flex items-center justify-center">
              <svg className="w-4 h-4 text-[#3ea6ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <span className="text-white font-semibold text-base tracking-tight">CapyStudio</span>
          </div>
          <span className="text-white/20 text-xs">
            {channels.length > 0 && `${channels.length} kanal takip ediliyor`}
          </span>
        </header>

        {/* Main content */}
        <main className="flex-1 flex flex-col items-center px-6 py-12">
          {/* Hero / Add Button */}
          <div className="text-center mb-12 animate-fadeIn">
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
              Kanal Takibi
            </h1>
            <p className="text-white/35 text-sm mb-8 max-w-xs mx-auto leading-relaxed">
              YouTube kanallarının günlük izlenme değişimlerini takip edin
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl btn-primary font-medium text-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              Kanal Ekle
            </button>
          </div>

          {/* Channel list */}
          <div className="w-full max-w-3xl">
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="glass rounded-2xl p-4 h-28 animate-pulse" />
                ))}
              </div>
            )}

            {!loading && channels.length === 0 && (
              <div className="text-center py-16 animate-fadeIn">
                <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M15 10l4.553-2.069A1 1 0 0121 8.869v6.262a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <p className="text-white/40 text-sm font-medium">Henüz kanal eklenmemiş</p>
                <p className="text-white/20 text-xs mt-1">
                  Yukarıdaki butona tıklayarak ilk kanalını ekle
                </p>
              </div>
            )}

            {!loading && channels.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {channels.map((channel, i) => (
                  <div
                    key={channel.id}
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <ChannelCard
                      channel={channel}
                      onClick={() => setSelectedChannel(channel)}
                      onDelete={handleDelete}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="px-6 py-4 border-t border-white/5 text-center">
          <p className="text-white/15 text-xs">
            Her gece 23:55&apos;te otomatik güncellenir
          </p>
        </footer>
      </div>

      {/* Modals */}
      {showModal && (
        <AddChannelModal
          onClose={() => setShowModal(false)}
          onAdded={fetchChannels}
        />
      )}

      {selectedChannel && (
        <AnalyticsOverlay
          channel={selectedChannel}
          onClose={() => setSelectedChannel(null)}
        />
      )}
    </div>
  );
}
