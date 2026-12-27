import type { BasicGuide } from '../types/dojo';

export const BASIC_GUIDES: BasicGuide[] = [
  {
    id: 'handwrap-180',
    group: 'handwrap',
    title: 'Hand Wrap Tinju (180 inci / 4,5 m)',
    subtitle: 'Perlindungan wajib pergelangan, buku jari, dan ibu jari untuk latihan striking & Kudo.',
    viewportMode: 'handwrap',
    durationLabel: '6 Langkah',
    steps: [
      {
        id: 'hw-1',
        title: '1. Kaitkan di Ibu Jari',
        instruction:
          'Masukkan lingkaran ujung hand wrap ke ibu jari. Pastikan sisi jahitan/tulisan menghadap ke atas ("This Side Down") agar Velcro berada di posisi yang benar di akhir nanti.',
        poseKey: 'stance',
        subSceneStep: 1,
        tip: 'Selalu lilit menjauh dari tubuh melewati punggung tangan (back of hand) agar lebih mengencang saat mengepal.',
      },
      {
        id: 'hw-2',
        title: '2. Kunci Pergelangan (3×)',
        instruction:
          'Lilitkan melingkari pergelangan tangan sebanyak 3 kali rapat namun tidak memutus aliran darah. Tahap ini menstabilkan sendi pergelangan saat benturan.',
        poseKey: 'stance',
        subSceneStep: 2,
        tip: 'Jangan terlalu ketat—jarimu masih harus bisa digerakkan nyaman.',
      },
      {
        id: 'hw-3',
        title: '3. Bantalan Buku Jari (3×)',
        instruction:
          'Naikkan wrap diagonal melintasi punggung tangan menuju buku jari (knuckles). Lilitkan 3× penuh mengelilingi seluruh permukaan buku jari dengan jari sedikit diregangkan.',
        poseKey: 'stance',
        subSceneStep: 3,
        tip: 'Regangkan jari saat melilit agar bantalan tidak terasa mencekik ketika tinju mengepal.',
      },
      {
        id: 'hw-4',
        title: '4. Pola Silang X di Punggung Tangan',
        instruction:
          'Bawa kain kembali diagonal turun ke pergelangan lalu naik kembali membentuk huruf X yang rapi di punggung tangan untuk mengunci tulang metacarpal.',
        poseKey: 'stance',
        subSceneStep: 4,
        tip: 'Pola X menyebarkan beban benturan ke seluruh struktur lengan bawah.',
      },
      {
        id: 'hw-5',
        title: '5. Sela-sela Jari (Kelingking–Manis–Tengah)',
        instruction:
          'Lilitkan satu kali melewati tiap sela jari (kelingking–manis, manis–tengah, tengah–telunjuk), lalu kunci masing-masing kembali ke pergelangan tangan.',
        poseKey: 'stance',
        subSceneStep: 5,
        tip: 'Pastikan lipatan kain tetap rata (tidak menggulung) di telapak tangan supaya genggaman nyaman.',
      },
      {
        id: 'hw-6',
        title: '6. Kunci Ibu Jari & Velcro Akhir',
        instruction:
          'Lilitkan sekali mengelilingi pangkal ibu jari untuk stabilitas, buat satu putaran terakhir merapikan buku jari, lalu habiskan sisa kain dan kunci Velcro di pergelangan.',
        poseKey: 'stance',
        subSceneStep: 6,
        tip: 'Uji dengan mengepal 3×: tangan harus terasa padat, lurus, dan tidak kesemutan.',
      },
    ],
  },
  {
    id: 'belt-standard',
    group: 'belt',
    title: 'Cara Mengikat Belt — Metode Standar',
    subtitle: 'Simpul rapi klasik untuk latihan Judo, Kudo, dan BJJ Gi.',
    viewportMode: 'belt',
    beltMethod: 'standard',
    durationLabel: '4 Langkah',
    steps: [
      {
        id: 'bs-1',
        title: '1. Tempelkan Tengah Sabuk di Pusar',
        instruction:
          'Lipat dua ujung sabuk untuk menemukan titik tengah, lalu tempelkan tepat di bawah pusar. Lingkarkan kedua ujung ke belakang punggung.',
        poseKey: 'stance',
        subSceneStep: 1,
        tip: 'Pastikan sabuk di belakang tetap rata dan tidak terpilin agar nyaman saat telentang di BJJ.',
      },
      {
        id: 'bs-2',
        title: '2. Silangkan Ujung Kiri & Kanan ke Depan',
        instruction:
          'Silangkan di belakang lalu bawa kedua ujung kembali ke depan. Jaga ujung kiri (Biru) dan kanan (Emas) sama panjang.',
        poseKey: 'stance',
        subSceneStep: 2,
      },
      {
        id: 'bs-3',
        title: '3. Selipkan Ujung Atas ke Bawah Semua Lapisan',
        instruction:
          'Tumpuk ujung Emas di atas ujung Biru, lalu selipkan ujung Emas dari bawah menembus naik melewati SEMUA lapisan sabuk yang melingkari pinggang.',
        poseKey: 'stance',
        subSceneStep: 3,
        tip: 'Menyelipkan di bawah semua lapisan menyatukan dua lilitan pinggang agar tidak terpecah.',
      },
      {
        id: 'bs-4',
        title: '4. Bentuk Simpul & Kencangkan Mendatar',
        instruction:
          'Silangkan ujung Biru (atas) membentuk loop di depan ujung Emas, masukkan naik lewat celah tengah, lalu tarik kedua ujung mendatar ke kiri-kanan.',
        poseKey: 'stance',
        subSceneStep: 4,
        tip: 'Simpul yang benar terlihat pipih seperti kue ketupat/biskuit keberuntungan dan kedua ekor mengarah rata ke samping.',
      },
    ],
  },
  {
    id: 'belt-superlock',
    group: 'belt',
    title: 'Cara Mengikat Belt — Superlock (Anti-Lepas)',
    subtitle: 'Metode kunci ganda yang tidak mudah lepas saat sparring keras atau randori.',
    viewportMode: 'belt',
    beltMethod: 'superlock',
    durationLabel: '6 Langkah',
    steps: [
      {
        id: 'bl-1',
        title: '1. Lilitkan Tengah Sabuk ke Pinggang',
        instruction:
          'Tempelkan bagian tengah di pusar, bawa kedua ekor mengelilingi pinggang ke belakang, lalu silangkan rapi kembali ke depan.',
        poseKey: 'stance',
        subSceneStep: 1,
      },
      {
        id: 'bl-2',
        title: '2. Samakan Panjang & Tumpuk Depan',
        instruction:
          'Pastikan ekor Biru dan Emas sejajar sama panjang. Tumpuk ekor Emas di atas ekor Biru membentuk huruf X rapat di pusar.',
        poseKey: 'stance',
        subSceneStep: 2,
      },
      {
        id: 'bl-3',
        title: '3. Selipkan Bawah Melalui Kedua Lapisan',
        instruction:
          'Dorong ekor Emas dari bawah menembus ke atas melewati kedua lapisan sabuk di pinggang, tarik kencang vertikal.',
        poseKey: 'stance',
        subSceneStep: 3,
      },
      {
        id: 'bl-4',
        title: '4. Buka Kantong Samping (Loop Pocket)',
        instruction:
          'Jangan langsung buat simpul! Selipkan ekor Biru masuk di antara dua lapisan sabuk di sisi kirimu membentuk kantong terbuka kecil.',
        poseKey: 'stance',
        subSceneStep: 4,
        tip: 'Inilah rahasia utama Superlock: mengait kedua lapisan sabuk ke dalam satu kunci silang.',
      },
      {
        id: 'bl-5',
        title: '5. Masukkan Ekor Emas Melewati Loop Biru',
        instruction:
          'Lilitkan ekor Emas turun melewati depan ekor Biru, lalu tusukkan menembus lubang/loop Biru ke arah sisi kanan dan keluar di atas sabuk.',
        poseKey: 'stance',
        subSceneStep: 5,
      },
      {
        id: 'bl-6',
        title: '6. Tarik Kuat Mendatar (Terkunci Mati!)',
        instruction:
          'Tarik ekor Biru ke kiri dan ekor Emas ke kanan secara kuat dan merata. Simpul Superlock akan mengunci ganda dan tetap rapi sepanjang sesi sparring.',
        poseKey: 'stance',
        subSceneStep: 6,
        tip: 'Meski ditarik saat grip-fighting Gi, simpul ini hampir tidak pernah terurai.',
      },
    ],
  },
  {
    id: 'ukemi-guide',
    group: 'ukemi',
    title: 'Ukemi (Teknik Jatuhan Aman)',
    subtitle: 'Wajib dikuasai sebelum dibanting di Judo, Kudo, maupun Takedown BJJ.',
    viewportMode: 'tatami',
    durationLabel: '3 Jenis',
    steps: [
      {
        id: 'uk-1',
        title: 'Mae Ukemi (Jatuh Depan — Persiapan)',
        instruction:
          'Mulai dari posisi jongkok rendah, bentuk segitiga dengan kedua telapak tangan dan lengan bawah siap menyerap benturan. Palingkan wajah sedikit ke samping.',
        poseKey: 'ukemiMaePrep',
        tip: 'Jangan pernah meluruskan siku saat menahan jatuh depan!',
      },
      {
        id: 'uk-2',
        title: 'Mae Ukemi (Pendaratan Lengan Bawah)',
        instruction:
          'Tepuk matras kuat dengan telapak tangan dan lengan bawah secara serentak, jaga perut/dada sedikit terangkat dan lutut tidak membentur lantai.',
        poseKey: 'ukemiMaeLand',
      },
      {
        id: 'uk-3',
        title: 'Ushiro Ukemi (Jatuh Belakang — Roll)',
        instruction:
          'Tempelkan dagu rapat ke dada (seperti melihat sabukmu), bungkukkan tulang belakang membulat seperti roda lalu guling ke belakang.',
        poseKey: 'ukemiUshiroPrep',
        tip: 'Dagu menempel dada adalah hukum wajib agar kepala belakang tidak membentur tatami.',
      },
      {
        id: 'uk-4',
        title: 'Ushiro Ukemi (Tepukan 45°)',
        instruction:
          'Sesaat sebelum punggung atas menyentuh matras, tepukkan kedua lengan lurus di sudut 45° dari badan dengan telapak menghadap ke bawah.',
        poseKey: 'ukemiUshiroLand',
      },
      {
        id: 'uk-5',
        title: 'Yoko Ukemi (Jatuh Samping — Persiapan)',
        instruction:
          'Ayunkan satu kaki menyilang ke depan sementara tangan sisi yang sama ditarik ke bahu lawan untuk memicu momentum guling miring.',
        poseKey: 'ukemiYokoPrep',
      },
      {
        id: 'uk-6',
        title: 'Yoko Ukemi (Pendaratan Samping)',
        instruction:
          'Mendarat di sisi otot punggung samping sambil menepuk matras kuat sudut 45°. Kedua lutut sedikit tertekuk dan tidak saling berbenturan.',
        poseKey: 'ukemiYokoLand',
      },
    ],
  },
  {
    id: 'solo-drills',
    group: 'drills',
    title: 'Solo Drills Fundamental Grappling',
    subtitle: '4 gerakan wajib pemanasan BJJ & Kudo untuk membangun mobilitas pinggul di rumah.',
    viewportMode: 'tatami',
    durationLabel: '4 Drill',
    steps: [
      {
        id: 'dr-1',
        title: 'Shrimping / Hip Escape (Start)',
        instruction:
          'Telentang dengan kedua lutut ditekuk rapat dan telapak kaki dekat bokong. Siku rapat melindungi tulang rusuk.',
        poseKey: 'drillShrimpPrep',
      },
      {
        id: 'dr-2',
        title: 'Shrimping (Geser Pinggul Keluar)',
        instruction:
          'Miring ke satu bahu, dorong kaki kuat ke matras sambil menggeser pinggul jauh ke belakang membentuk huruf L.',
        poseKey: 'drillShrimpHipOut',
        tip: 'Lakukan 20 repetisi kiri-kanan setiap pemanasan sebelum sparring.',
      },
      {
        id: 'dr-3',
        title: 'Bridging / Upa (Persiapan)',
        instruction:
          'Tarik kedua tumit sedekat mungkin dengan bokong, buka telapak kaki selebar bahu, tangan siap di dada.',
        poseKey: 'drillUpaPrep',
      },
      {
        id: 'dr-4',
        title: 'Bridging / Upa (Jembatan Bahu)',
        instruction:
          'Ledakkan pinggul setinggi mungkin bertumpu pada SATU bahu (bukan kepala/leher!) sambil mengayunkan tangan diagonal.',
        poseKey: 'drillUpaBridge',
        tip: 'Jangan pernah bertumpu pada puncak kepala agar tulang leher selalu aman.',
      },
      {
        id: 'dr-5',
        title: 'Technical Stand-up (Base)',
        instruction:
          'Tangan kanan menumpu kuat di belakang pinggul, lengan kiri lurus di depan menjaga wajah (frame), kaki kiri menapak siap mendorong.',
        poseKey: 'drillTechStandBase',
      },
      {
        id: 'dr-6',
        title: 'Technical Stand-up (Berdiri Aman)',
        instruction:
          'Angkat pinggul, tarik kaki kanan melewati celah tangan-kaki ke belakang menuju kuda-kuda berdiri siap bertarung.',
        poseKey: 'drillTechStandUp',
        tip: 'Digunakan setiap kali bangun dari lantai dalam situasi self-defense maupun Kudo.',
      },
      {
        id: 'dr-7',
        title: 'Granby Roll (Persiapan)',
        instruction:
          'Masuk dari posisi turtle atau duduk rendah, tekuk lutut dan selipkan bahu membulat ke depan-bawah.',
        poseKey: 'drillGranbyPrep',
      },
      {
        id: 'dr-8',
        title: 'Granby Roll (Guling Bahu Melintang)',
        instruction:
          'Gulingkan berat tubuh melintasi kedua tulang belikat (bukan tulang leher!) sambil menendang kaki memutar untuk memulihkan guard.',
        poseKey: 'drillGranbyRoll',
        tip: 'Drill luar biasa untuk mencegah lawan mengambil punggung (back take) di No-Gi.',
      },
    ],
  },
  {
    id: 'home-conditioning',
    group: 'home',
    title: 'Latihan Rumah (Stamina & Strength)',
    subtitle: 'Program mandiri tanpa alat di rumah untuk daya tahan rolling BJJ & kardio Kudo.',
    viewportMode: 'tatami',
    durationLabel: '2 Program',
    steps: [
      {
        id: 'hm-1',
        title: 'BJJ Solo Workout (Mobilitas & Grappling Flow)',
        instruction:
          'Rangkaian latihan solo di matras rumah: shrimping, bridging/upa, technical stand-up, dan hip switches selama 15–20 menit.',
        poseKey: 'drillShrimpHipOut',
        tip: 'Gunakan Dojo Round Timer preset Tabata (20/10×8) atau Positional Drill untuk ritme konsisten.',
      },
      {
        id: 'hm-2',
        title: 'MMA / Kudo Bodyweight Circuit (Stamina Ledakan)',
        instruction:
          'Sirkuit tanpa alat: sprawl, burpee-jab-cross, mountain climbers, squat jump, dan shadowboxing intensitas tinggi.',
        poseKey: 'sprawl',
        tip: 'Jaga kualitas guard & napas hidung saat jeda 10–30 detik antar set.',
      },
    ],
  },
];
