# CapyStudio Kurulum Kılavuzu

Bu kılavuz seni adım adım tüm servisleri kurmaya yönlendirecek. Yazılım bilgisi gerektirmez.

---

## 📋 İçindekiler

1. [YouTube API Anahtarı Alma](#1-youtube-api-anahtarı-alma)
2. [Supabase Veritabanı Kurulumu](#2-supabase-veritabanı-kurulumu)
3. [Vercel'e Deploy Etme](#3-vercele-deploy-etme)
4. [GitHub Actions Ayarlama](#4-github-actions-ayarlama)
5. [Test Etme](#5-test-etme)

---

## 1. YouTube API Anahtarı Alma

### Adım 1.1: Google Cloud Console'a Git
1. Tarayıcında şu adrese git: https://console.cloud.google.com/
2. Google hesabınla giriş yap

### Adım 1.2: Yeni Proje Oluştur
1. Sol üstte "Select a project" (Proje seç) yazısına tıkla
2. Açılan pencerede sağ üstte "NEW PROJECT" (Yeni Proje) butonuna tıkla
3. Proje adı olarak "CapyStudio" yaz
4. "CREATE" (Oluştur) butonuna tıkla
5. Proje oluşturulana kadar bekle (30 saniye kadar sürebilir)

### Adım 1.3: YouTube Data API'yi Etkinleştir
1. Sol menüden "APIs & Services" > "Library" seç
2. Arama kutusuna "YouTube Data API v3" yaz
3. Çıkan sonuca tıkla
4. Mavi "ENABLE" (Etkinleştir) butonuna tıkla

### Adım 1.4: API Anahtarı Oluştur
1. Sol menüden "APIs & Services" > "Credentials" seç
2. Üstte "+ CREATE CREDENTIALS" butonuna tıkla
3. Açılan menüden "API key" seç
4. Bir anahtar oluşturulacak, bunu kopyala ve bir yere kaydet
5. "CLOSE" (Kapat) butonuna tıkla

**⚠️ ÖNEMLİ:** Bu anahtarı kimseyle paylaşma! Şuna benzer görünecek:
```
AIzaSyC1234567890abcdefghijklmnop
```

---

## 2. Supabase Veritabanı Kurulumu

### Adım 2.1: Supabase'e Kayıt Ol
1. Tarayıcında şu adrese git: https://supabase.com/
2. Sağ üstte "Start your project" veya "Sign Up" butonuna tıkla
3. GitHub hesabınla giriş yap (en kolay yol)

### Adım 2.2: Yeni Proje Oluştur
1. Dashboard'da "New Project" butonuna tıkla
2. Şu bilgileri doldur:
   - **Name:** CapyStudio
   - **Database Password:** Güçlü bir şifre oluştur ve BİR YERE KAYDET
   - **Region:** Europe (Frankfurt) - Türkiye'ye en yakın
3. "Create new project" butonuna tıkla
4. Proje oluşturulana kadar bekle (1-2 dakika sürebilir)

### Adım 2.3: Veritabanı Tablolarını Oluştur
1. Sol menüden "SQL Editor" seç (veritabanı ikonu)
2. "New query" butonuna tıkla
3. Projendeki `supabase/schema.sql` dosyasının içeriğini kopyala
4. SQL editörüne yapıştır
5. Sağ üstte yeşil "Run" butonuna tıkla
6. "Success" mesajı görmelisin

### Adım 2.4: API Anahtarlarını Al
1. Sol menüden "Project Settings" (dişli ikonu) seç
2. Sol taraftan "API" sekmesine tıkla
3. Şu değerleri kopyala ve kaydet:

| Değer | Nerede Bulacaksın |
|-------|-------------------|
| **Project URL** | "Project URL" başlığı altında |
| **anon public** | "Project API keys" altında, "anon" "public" yazan |
| **service_role** | "Project API keys" altında, "service_role" "secret" yazan (görmek için "Reveal" tıkla) |

**⚠️ ÖNEMLİ:** `service_role` anahtarını asla frontend'de kullanma, sadece backend için!

---

## 3. Vercel'e Deploy Etme

### Adım 3.1: GitHub'a Projeyi Yükle

#### Önce GitHub'da Repo Oluştur:
1. https://github.com/ adresine git ve giriş yap
2. Sağ üstte "+" ikonuna tıkla > "New repository"
3. Repository name: `capystudio`
4. "Private" seç (özel repo)
5. "Create repository" butonuna tıkla

###
1. echo "# capystudio" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/cavidmw/capystudio.git
git push -u origin main


**Not:** `KULLANICI_ADIN` yerine GitHub kullanıcı adını yaz.

### Adım 3.2: Vercel'e Bağla
1. https://vercel.com/ adresine git
2. "Start Deploying" veya "Sign Up" butonuna tıkla
3. GitHub ile giriş yap
4. "Import Project" veya "Add New..." > "Project" seç
5. GitHub repo listesinden "capystudio" seç
6. "Import" butonuna tıkla

### Adım 3.3: Ortam Değişkenlerini Ekle
Deploy ekranında "Environment Variables" bölümünü bul ve şu değişkenleri ekle:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key |
| `YOUTUBE_API_KEY` | Google Cloud API anahtarın |
| `CRON_SECRET` | Rastgele uzun bir string (örn: `gizli-anahtar-12345-xyz`) |

Her birini ekledikten sonra "Add" butonuna tıkla.

### Adım 3.4: Deploy Et
1. "Deploy" butonuna tıkla
2. Deploy tamamlanana kadar bekle (2-3 dakika)
3. Tamamlandığında sana bir URL verilecek, örn: `https://capystudio-xxx.vercel.app`
4. Bu URL'yi kopyala ve kaydet

### Adım 3.5: APP_URL Değişkenini Ekle
1. Vercel'de projenin sayfasına git
2. "Settings" sekmesine tıkla
3. Sol menüden "Environment Variables" seç
4. Yeni değişken ekle:
   - Name: `NEXT_PUBLIC_APP_URL`
   - Value: Vercel'in verdiği URL (örn: `https://capystudio-xxx.vercel.app`)
5. "Save" butonuna tıkla
6. "Deployments" sekmesine git, en son deployment'ın yanındaki "..." > "Redeploy" tıkla

---

## 4. GitHub Actions Ayarlama

GitHub Actions her gece 23:55'te otomatik olarak YouTube'dan veri çekecek.

### Adım 4.1: GitHub Secrets Ekle
1. GitHub'da repo sayfana git
2. "Settings" sekmesine tıkla
3. Sol menüden "Secrets and variables" > "Actions" seç
4. "New repository secret" butonuna tıkla
5. Şu secret'ları ekle:

| Name | Value |
|------|-------|
| `APP_URL` | Vercel URL'in (örn: `https://capystudio-xxx.vercel.app`) |
| `CRON_SECRET` | Vercel'e eklediğin aynı CRON_SECRET değeri |

### Adım 4.2: Actions'ı Etkinleştir
1. GitHub repo sayfanda "Actions" sekmesine tıkla
2. "I understand my workflows, go ahead and enable them" butonuna tıkla
3. Sol tarafta "Günlük İzlenme Verisi Çek" workflow'unu göreceksin

### Adım 4.3: Manuel Test Et
1. "Günlük İzlenme Verisi Çek" workflow'una tıkla
2. Sağ tarafta "Run workflow" butonuna tıkla
3. Açılan menüde tekrar "Run workflow" tıkla
4. Workflow'un başarıyla tamamlandığını gör (yeşil tik)

---

## 5. Test Etme

### Adım 5.1: Uygulamayı Aç
1. Vercel URL'ine git (örn: `https://capystudio-xxx.vercel.app`)
2. Karanlık temalı ana sayfayı görmelisin

### Adım 5.2: Kanal Ekle
1. "Kanal Ekle" butonuna tıkla
2. Bir YouTube kanal linki veya @kullanıcıadı gir
3. Önizleme görünecek
4. "Ekle" butonuna tıkla

### Adım 5.3: Grafik Kontrolü
1. Eklenen kanal kartına tıkla
2. Analiz sayfası açılacak
3. İlk gün grafik boş olacak (normal!)
4. Ertesi gün gece 23:55'ten sonra ilk veri noktası görünecek

---

## 🎉 Tebrikler!

Kurulum tamamlandı! Artık:
- Kanal ekleyebilirsin
- Her gece otomatik veri toplanacak
- 30 günlük grafikler oluşacak

---

## ❓ Sık Sorulan Sorular

### "Kanal bulunamadı" hatası alıyorum
- YouTube API anahtarının doğru olduğundan emin ol
- Kanal linkinin geçerli olduğunu kontrol et

### Grafik boş görünüyor
- Normal! İlk veri ertesi gün gece 23:55'te toplanacak
- Manuel test için GitHub Actions'ta "Run workflow" yapabilirsin

### GitHub Actions çalışmıyor
- Secrets'ların doğru eklendiğinden emin ol
- APP_URL'in sonunda `/` olmamalı

---

## 📞 Destek

Sorun yaşarsan:
1. Vercel'de "Deployments" > son deployment > "Logs" kontrol et
2. GitHub Actions'ta workflow loglarını kontrol et
3. Tarayıcıda F12 > Console'da hata var mı bak
