-- CapyStudio Veritabanı Şeması
-- Supabase SQL Editörüne yapıştırın ve "Run" butonuna tıklayın

-- Kanallar tablosu
CREATE TABLE IF NOT EXISTS channels (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id text UNIQUE NOT NULL,
  title text NOT NULL,
  thumbnail_url text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Kanal istatistikleri tablosu
CREATE TABLE IF NOT EXISTS channel_stats (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id text NOT NULL REFERENCES channels(channel_id) ON DELETE CASCADE,
  date date NOT NULL,
  total_views bigint NOT NULL DEFAULT 0,
  daily_diff bigint,
  created_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT channel_stats_channel_id_date_key UNIQUE (channel_id, date)
);

-- İndeksler (hızlı sorgular için)
CREATE INDEX IF NOT EXISTS idx_channel_stats_channel_id ON channel_stats(channel_id);
CREATE INDEX IF NOT EXISTS idx_channel_stats_date ON channel_stats(date DESC);
CREATE INDEX IF NOT EXISTS idx_channel_stats_channel_date ON channel_stats(channel_id, date DESC);

-- Row Level Security (RLS) - Güvenlik için etkinleştirin
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_stats ENABLE ROW LEVEL SECURITY;

-- Service role tam erişim politikaları (API route'ları için)
CREATE POLICY "Service role full access channels"
  ON channels FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access channel_stats"
  ON channel_stats FOR ALL
  USING (true)
  WITH CHECK (true);
