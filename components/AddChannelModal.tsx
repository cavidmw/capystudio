"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

type PreviewData = {
  channelId: string;
  title: string;
  thumbnailUrl: string;
  totalViews: number;
};

type Props = {
  onClose: () => void;
  onAdded: () => void;
};

export default function AddChannelModal({ onClose, onAdded }: Props) {
  const [input, setInput] = useState("");
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setPreview(null);
    setError(null);

    if (input.trim().length < 3) return;

    debounceRef.current = setTimeout(async () => {
      setLoadingPreview(true);
      try {
        const res = await fetch(
          `/api/preview?input=${encodeURIComponent(input.trim())}`
        );
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Kanal bulunamadı");
          setPreview(null);
        } else {
          setPreview(data);
          setError(null);
        }
      } catch {
        setError("Bağlantı hatası");
      } finally {
        setLoadingPreview(false);
      }
    }, 700);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [input]);

  async function handleAdd() {
    if (!preview) return;
    setAdding(true);
    setError(null);
    try {
      const res = await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: preview.channelId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Eklenemedi");
      } else {
        onAdded();
        onClose();
      }
    } catch {
      setError("Bağlantı hatası");
    } finally {
      setAdding(false);
    }
  }

  function formatViews(n: number) {
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Mr`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} Mn`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)} B`;
    return n.toString();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-overlayIn" />
      <div className="relative w-full max-w-md animate-modalIn">
        <div className="glass rounded-2xl p-6 shadow-2xl shadow-black/50">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-white">Kanal Ekle</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
            >
              ✕
            </button>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Kanal linki veya @kullaniciadi"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-yt-blue/50 focus:bg-white/8 transition-all text-sm"
          />

          <div className="mt-4 min-h-[80px]">
            {loadingPreview && (
              <div className="flex items-center gap-3 p-3 glass rounded-xl">
                <div className="w-12 h-12 rounded-full bg-white/10 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-white/10 rounded animate-pulse w-3/4" />
                  <div className="h-2 bg-white/10 rounded animate-pulse w-1/2" />
                </div>
              </div>
            )}

            {!loadingPreview && preview && (
              <a
                href={`https://youtube.com/channel/${preview.channelId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 glass rounded-xl glass-hover cursor-pointer group"
              >
                <Image
                  src={preview.thumbnailUrl}
                  alt={preview.title}
                  width={48}
                  height={48}
                  className="rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate group-hover:text-yt-blue transition-colors">
                    {preview.title}
                  </p>
                  <p className="text-white/40 text-xs mt-0.5">
                    {formatViews(preview.totalViews)} toplam izlenme
                  </p>
                </div>
                <svg
                  className="w-4 h-4 text-white/30 group-hover:text-yt-blue transition-colors flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
            )}

            {!loadingPreview && error && input.trim().length >= 3 && (
              <p className="text-red-400/80 text-sm px-1">{error}</p>
            )}
          </div>

          <div className="mt-5 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 hover:text-white hover:border-white/20 transition-colors text-sm"
            >
              İptal
            </button>
            <button
              onClick={handleAdd}
              disabled={!preview || adding}
              className="flex-1 py-2.5 rounded-xl btn-primary font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
            >
              {adding ? "Ekleniyor..." : "Ekle"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
