# Hype Radar YZVKZV

Tools analisis konten: topik yang lagi hype hari ini dari sumber resmi saja.

Sumber data:
- Google Trends Indonesia (RSS resmi)
- Antara (RSS resmi)
- CNN Indonesia (RSS resmi)
- YouTube Trending Indonesia (YouTube Data API v3 resmi, opsional)

TikTok dan Instagram tidak menyediakan API publik untuk trending,
jadi tidak diambil. Topik hype biasanya muncul di Trends dan berita lebih dulu.

## Cara deploy

1. Upload folder ini ke GitHub sebagai repo baru, misalnya `hype-radar`.
2. Di Vercel, Import repo tersebut. Framework: Other. Tanpa build command.
3. (Opsional) Untuk YouTube: buat API key di Google Cloud Console,
   aktifkan YouTube Data API v3, lalu di Vercel Settings > Environment Variables
   tambahkan `YOUTUBE_API_KEY`. Redeploy.
4. Buka domain Vercel-nya. Data diperbarui tiap dibuka, cache 15 menit.

## Cara pakai

- Urutan teratas adalah topik paling panas menurut skor gabungan
  (sumber, volume pencarian/views, dan kemunculan lintas media).
- Tombol "Jadikan Video" menyalin perintah topik untuk dikirim ke Muse,
  lalu dibuatkan video analisis 1 menit format YZVKZV.

Never Surrender - Yusup Supyana (YZVKZV) & Muse
