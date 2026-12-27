# Changelog — Dojo Playbook

Semua pembaruan penting pada aplikasi web PWA **Dojo Playbook** dicatat di sini.

## [v3.0.0] — 2026-12-27 *(Native Premium Edition)*
### Perubahan Mayor & Fitur Baru
- **Arsitektur 4 Tab Native:**
  - `Belajar`: Sub-pill `Kudo (Kihon & Kombo)`, `BJJ Flowchart`, `Takedown & Bantingan`, `Sejarah` + carousel horizontal **Fokus Minggu Ini** (Pin maks. 5 teknik).
  - `Latihan`: Sub-pill `Challenge (Saitama)`, `Simulasi & Kuis`, `Counter Finder`.
  - `Dasar`: Sub-pill `Hand Wrap`, `Ikat Belt`, `Ukemi`, `Solo Drills`, `Latihan Rumah`.
  - `Tools`: Otomatis menyembunyikan viewport 3D/Video (**100% Full-Screen**) berisi `Round Timer`, `Logbook`, `Skor & Aturan`, `Kamus`.
- **Estetika OLED Premium (`#05070B`) & Native Feel:** Kartu `#0F141F` (`border-white/[0.06]`), Floating Bottom Tab Bar mobile (`bg-[#0F141F]/85 backdrop-blur-xl`), *header* 1 baris desktop, tipografi `tabular-nums`, `overscroll-behavior-y: none`, *touch target* `≥44px`, dan **Bottom Sheet** halus untuk kamera 3D & filter kategori.
- **Viewport Minimalis (`48fr / 52fr` Desktop, `40vh` Mobile):** 1 pill judul kiri atas, switch **`3D | Video | Mati`** + ikon Kamera kanan atas, subtitle 1 baris, scrubber tipis, dan 1 tombol cycle kecepatan (`1x → 1.5x → 0.5x`).
- **5 Fitur Baru v3.0.0:**
  1. **Global Quick Search (`Ctrl+K` / Ikon 🔍)** menyaring Kihon, Kombo, Takedown, BJJ, Dasar, Counter Finder, dan Kamus.
  2. **Pin "Fokus Minggu Ini"** (maks. 5 teknik, tersimpan di `localStorage`).
  3. **End-to-End Flow:** tombol **"Drill di Timer"** pada kartu teknik & **Post-Session Bottom Sheet** (*"Simpan ke Logbook"*) saat timer / Daily Challenge tuntas.
  4. **Mat Mode** di Round Timer (layar penuh OLED kontras tinggi terbaca 3–5m + Wake Lock + 200% Dojo Boost).
  5. **Backup & Restore 1-Klik (JSON)** di dalam modal badge **`v3.0.0`** (Changelog, Status PWA, Export/Import `.json`).
- **Redesign Logo & App Icon Minimalis:** Emblem perisai heksagonal `#090D16` + gerbang Torii & simpul sabuk metalik perak + aksen Crimson `#EF4444`. Ikon PWA diregenerasi: `icon-192.png`, `icon-512.png`, `maskable-icon-512.png`, `apple-touch-icon.png`, `favicon.svg`, dan `pwa-icon.svg`.
- **Audit & Kurasi Referensi Video YouTube (Family-Friendly & Sopan):**
  - **Push-Up:** `IODxDxX7oi4` (*shirtless*) diganti → **`WDIpL0pjun0`** (NASM) & alt **`GX87fbBd78A`** (E3 Rehab, kaos penuh).
  - **Squat:** `aclHkVaku9U` (*sports bra*) diganti → **`yzL1543i1-o`** (E3 Rehab Bodyweight Squat, kaos penuh) & alt **`YaXPRqUwItQ`**.
  - **Sit-Up:** `1fbU_MkV7NE` (*tanktop/celana pendek*) diganti → **`pCX65Mtc_Kk`** (PT Form, pakaian tertutup sopan) & alt **`jDwoBqPH0jk`**.
  - **Lari:** `_kGESn8ArrU` diganti → **`brFHyOtTwH4`** (GTN, kaos penuh & celana lari).

## [v2.4.0] — 2026-12-27
### Diperbaiki & Ditingkatkan
- **Perbaikan Total Install PWA Chrome Android (WebAPK):**
  - Menetapkan `base`, `manifest.id`, `start_url`, `scope`, dan `workbox.navigateFallback` eksplisit ke `/dojo-playbook/` saat build GitHub Pages (`GITHUB_ACTIONS=true`) dan `/` saat build lokal ([`vite.config.ts`](vite.config.ts)).
  - Menghapus duplikasi *precache* di `sw.js` (`includeAssets` dihapus karena sudah dicakup `globPatterns`), serta menyisakan **3 ikon raster PNG murni** (`192×192`, `512×512`, `maskable 512×512`) tanpa SVG di `manifest.icons` ditambah `display_override` dan `prefer_related_applications: false`.
  - Menambahkan indikator diagnostik `HTTPS / Aman` & `Service Worker Aktif` pada modal install PWA ([`PwaInstallModal.tsx`](src/components/layout/PwaInstallModal.tsx)).
- **Video YouTube 100% Spesifik per Sesi & Gerakan (`src/data/youtubeMap.ts`):**
  - **Daily Challenge:** Setiap misi kini hanya menampilkan panduan khusus gerakan tersebut (**Push-Up** `IODxDxX7oi4`, **Sit-Up** `jDwoBqPH0jk`, **Squat** `aclHkVaku9U`, **Lari** `_kGESn8ArrU`, **Sprawl** `Ys5Uv3UDOjc`, **Shrimping** `H0Qc89d4LKU`, masing-masing dengan alternatif khusus).
  - **Takedown, BJJ & Solo Drills:** Menambahkan video tutorial spesifik untuk **Single Leg** (`aYm_o3HaaA0`), **Uchi Mata** (`XBYFsesDNm4`), **Ouchi Gari** (`j-CZwLBdqjk`), **Tomoe Nage** (`PGgkfKIbZYY`), **Loop Choke** (`SNASDxyjcAA`), dan **Technical Stand-Up** (`YAFqZsIV9ns`).
- **Auto-Advance Daily Challenge (`DailyChallengePanel.tsx`):** Saat satu misi selesai 100% (mis. *Push-Up* tuntas), viewport **3D & YouTube** otomatis berpindah ke misi berikutnya yang belum selesai (mis. *Sit-Up / Core*). Menekan tombol progres juga otomatis menyinkronkan viewport ke misi terkait.

## [v2.3.1] — 2026-12-27
### Diperbaiki & Ditingkatkan
- **Perbaikan Install PWA Android WebAPK & iOS Safari:** Menambahkan ikon raster PNG asli (`pwa-192x192.png` `any`, `pwa-512x512.png` `any`, `pwa-maskable-512x512.png` `maskable`, dan `apple-touch-icon.png` `180×180`), `id: './'` pada manifest (`vite.config.ts`), serta meta tag `mobile-web-app-capable` / `apple-mobile-web-app-*` di `index.html` agar Chrome Android dapat menginstall aplikasi penuh (bukan sekadar shortcut).
- **Tukar Posisi Navigasi (`Challenge` ↔ `Sejarah`):** **Daily Challenge (Saitama Training)** dipindahkan ke **navbar utama & bottom bar mobile** untuk akses cepat harian, sementara modul **Sejarah & Lineage** dipindahkan rapi menjadi sub-tab di dalam **Dojo Tools**.
- **Visualisasi 3D & Video YouTube untuk Daily Challenge:** Seluruh 6 misi (*Push-Up, Sit-Up/Core, Squat, Lari/Jogging, Sprawl Drill, Shrimping*) kini memiliki **animasi 3D solo** (`src/data/poses.ts`) dan **mapping referensi video YouTube** (`src/data/youtubeMap.ts`) sehingga pengguna bisa memeriksa form gerakan langsung di mode `3D` maupun `YouTube`.

## [v2.3.0] — 2026-12-27
### Ditambahkan & Ditingkatkan
- **Audio Boost hingga 200% (`src/utils/dojoAudio.ts` & `DojoToolkitModule.tsx`):** Menambahkan stage *soft-clip saturation* (`WaveShaperNode`) sebelum `DynamicsCompressorNode` agar volume boost `0%–200%` terdengar jauh lebih lantang dan jernih di speaker HP tanpa pecah kasar.
- **Voice Training Context-Aware (`Auto | English | Indonesia`):** Mode **`Auto`** otomatis memisahkan pelafalan per konteks—istilah tinju/kickboxing/grappling memakai suara **English (`en-US`)**, teknik Jepang (*Osoto Gari, Mae Geri, Hiji Uchi*, dll.) memakai **`ja-JP`** (fallback `en-US`), dan aba-aba ronde memakai **`id-ID`**. Tersedia di **Shadowboxing** maupun **Dojo Round Timer**.
- **Daily Challenge (Saitama Training) (`src/data/dailyChallenge.ts` & `DailyChallengePanel.tsx`):** Sub-tab baru **`Challenge`** di **Dojo Tools** dengan 3 tier (**Pemula 30%**, **Petarung 60%**, **Saitama Mode 100%**: 100 Push-up, 100 Sit-up, 100 Squat, 10 km Lari, 50 Sprawl, 50 Shrimping), pelacak *Streak* harian, kalender konsistensi 7 hari, sistem *Rank Daya Tahan*, perayaan *Boxing Bell*, dan pintasan ke **Timer Tabata**.
- **Pop-up & Modal Panduan Install PWA (`src/components/layout/PwaInstallModal.tsx`):** Banner pop-up bawah non-intrusif + tombol **`Install App`** yang selalu tersedia di header lengkap dengan panduan visual khusus **iPhone/iPad (Safari)**, **Android (Chrome)**, dan **Desktop (Chrome/Edge)**.
- **Mode Tanpa Visualisasi (`3D | YouTube | Mati`):** Menambahkan opsi **`Mati`** untuk menonaktifkan 3D WebGL maupun iframe YouTube sekaligus (hemat baterai & kuota) dan melebarkan panel kurikulum/tools ke lebar penuh.

## [v2.2.1] — 2026-12-27
### Ditambahkan
- **Mode YouTube per Gerakan (`src/data/youtubeMap.ts`):** Toggle **`3D | YouTube`** pada viewport utama agar setiap teknik—mulai dari *Kihon* (13 teknik tunggal dengan *timestamp* tepat ke video Azuma Sensei `IIsr-YumQ_Q`), *Takedown & Bantingan*, *BJJ Flowchart* (Guard, Pass, Submissions termasuk *timestamp* Arm Triangle, RNC, Guillotine, Heel Hook, Kimura, Americana), *Panduan Dasar* (Hand Wrap + alternatif, Belt Superlock, Ukemi, Solo Drills), hingga *Latihan Rumah*—langsung memuat video YouTube yang relevan via `youtube-nocookie.com/embed/{id}?start={seconds}&rel=0`.
- **Pill Lompat Video dalam Kombo:** Untuk kombo multi-gerakan (Playbook 54 Kombo, Matrix, Custom Kombo, Game Plan) serta modul dengan video alternatif (*Hand Wrap*, *Osoto Gari*), tampil tombol *pill* ringkas di bawah player untuk melompat cepat antar referensi video dan *timestamp*.
- **Tombol "Buka di YouTube ↗":** Ditambahkan di pojok kanan bawah player sebagai fallback langsung bila sebuah video membatasi *embed*.
- **Kategori Baru "Latihan Rumah":** Ditambahkan di modul **Panduan Dasar** (`BJJ Solo Workout` & `MMA Bodyweight Circuit`) beserta checklist progres tersimpan di `localStorage`.

## [v2.2.0] — 2026-12-27
### Ditingkatkan
- **Dojo Round Timer (`src/utils/dojoAudio.ts` & `DojoToolkitModule.tsx`):**
  - Upgrade Web Audio API dengan `masterGain` (**0%–150% Boost**) → `DynamicsCompressorNode` anti-clipping agar lantang dan jernih di speaker HP.
  - 6 suara sintetis berbeda jelas: *Bel Tinju Mulai (1×)*, *Bel Tinju Stop (3× cepat)*, *Clapper Warning / Hyoshigi (3×)*, *Pip Countdown 3–2–1*, *Peluit Wasit 30s Ground Kudo (2×)*, dan *Double-Clap Interval Drill*.
  - Opsi **Voice Callout (Bahasa Indonesia)** via Web Speech API, preset baru **Tabata (20/10×8)** & **Positional Drill (2m/30s×6)**, pilihan **Waktu Warning** (`Mati / 10 / 15 / 30 detik`), **Interval Drill**, **Panel Tes Semua Bunyi**, serta **Screen Wake Lock API** (`Layar ON`).

## [v2.1.0] — 2026-12-27
### Ditambahkan
- **Modul Takedown & Bantingan (16 Teknik × 4 Fase 3D):** Terintegrasi di modul **Kudo** (seragam Kudogi) dan **BJJ** (mengikuti toggle Gi / No-Gi), lengkap dengan filter `Semua (16)`, `Judo / Gi (8)`, `Wrestling / No-Gi (6)`, dan `Defense (2)`, panah *Kuzushi*, *Ukemi* mendarat, serta integrasi ke **Custom Kombo Kudo** & **BJJ Game Plan Builder**.

## [v2.0.0] — 2026-12-27
### Ditambahkan
- Rilis perdana **Dojo Playbook 3D** dengan Three.js Studio Viewport, 3 seragam autentik (**Kudogi**, **BJJ Gi**, **Rashguard No-Gi**), tangan 5 jari artikulasi, animasi Catmull-Rom spline + *Kinetic Chain*, *Hybrid `.glb` Loader*, 13 Kihon, 54 Kombo Kudo, Shadowboxing Generator, Matrix Builder (512 kombinasi), BJJ Flowchart (27 node), Simulasi & Counter Finder, Panduan Dasar (Hand Wrap 180", Belt Superlock, Ukemi, Solo Drills), Sejarah & Lineage, dan Dojo Toolkit (Timer, Logbook, Scoreboard, Kamus 34 Istilah).
