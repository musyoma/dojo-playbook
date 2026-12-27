import type { Discipline, TakedownTechnique, ViewportSequence } from '../types/dojo';

export const TAKEDOWN_PHASE_LABELS = [
  '1. Grip & Setup',
  '2. Kuzushi',
  '3. Tsukuri',
  '4. Kake & Land',
];

export const TAKEDOWN_TECHNIQUES: TakedownTechnique[] = [
  // =========================================================================
  // A. BANTINGAN JUDO & DOGI (8 TEKNIK — KUDO & BJJ GI)
  // =========================================================================
  {
    id: 'td-osoto-gari',
    name: 'Osoto Gari',
    subtitle: 'Major Outer Reap',
    category: 'judo',
    disciplines: ['kudo', 'gi'],
    defaultDiscipline: 'gi',
    kuzushiDirection: 'Mundur-diagonal ke tumit belakang kanan Uke',
    landingControl: 'Side Control',
    summary:
      'Bantingan sapuan luar klasik: pindahkan seluruh beban Uke ke satu tumit belakang, melangkah sejajar di sampingnya, lalu sapu kaki luarnya ke belakang.',
    keyCue:
      'Pastikan dada menempel rapat ke dada/bahu Uke sebelum kaki kanan menyapu. Tarik lengan ke bawah seperti menyetir mobil agar bahu Uke terkunci mundur.',
    commonMistakes: [
      'Menyapu dari jarak jauh dengan badan condong ke belakang sehingga rentan di-counter Osoto Gaeshi.',
      'Melupakan Kuzushi ke tumit belakang sehingga kaki Uke masih kokoh menapak di matras.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Pegang kerah kanan atas (tsurite) dan lengan siku kiri (hikite) Uke dengan postur stabil.',
        poseKey: 'tdGripGi',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Off-Balance)',
        instruction:
          'Dorong bahu/kerah Uke mundur dan tarik lengannya ke bawah-belakang agar beban pindah ke tumit kanan.',
        poseKey: 'tdKuzushiBackRight',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Masuk & Sapu Luar)',
        instruction:
          'Melangkah dalam di luar kaki Uke, tempelkan dada, lalu ayunkan kaki kanan lurus menyapu bagian belakang paha/betis Uke.',
        poseKey: 'osotoGari',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Banting & Mendarat)',
        instruction:
          'Banting Uke lurus ke belakang hingga Ukemi di matras, lalu langsung mendarat stabil di Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-ouchi-gari',
    name: 'Ouchi Gari',
    subtitle: 'Major Inner Reap',
    category: 'judo',
    disciplines: ['kudo', 'gi'],
    defaultDiscipline: 'gi',
    kuzushiDirection: 'Mundur lurus ke belakang arah tumit kiri Uke',
    landingControl: 'Side Control',
    summary:
      'Dorong bahu Uke mundur hingga bebannya tertumpu di kaki belakang, lalu kait paha dalamnya dari sisi dalam dan jatuhkan lurus ke belakang.',
    keyCue:
      'Arah sapuan kaki dalam membentuk lingkaran datar di lantai (seperti jangka). Dorong terus dada ke arah kaki yang dikait sampai Uke jatuh.',
    commonMistakes: [
      'Menendang kaki dalam Uke dari belakang alih-alih mengait & menyapu ke samping-belakang.',
      'Kepala terlalu jauh mundur sehingga tidak ada tekanan dorongan pada tubuh atas Uke.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Ambil grip kerah dan lengan kuat, jaga siku rapat untuk membatasi jarak gerak Uke.',
        poseKey: 'tdGripGi',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Off-Balance)',
        instruction:
          'Tekan tubuh atas Uke mundur ke arah belakang sehingga kedua kakinya melambat dan beban pindah ke tumit.',
        poseKey: 'tdKuzushiBackRight',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Masuk & Kait Dalam)',
        instruction:
          'Melangkah rapat di antara kaki Uke, kait betis/paha dalamnya dengan kaki kanan, lalu putar menyapu keluar.',
        poseKey: 'ouchiGari',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Banting & Mendarat)',
        instruction:
          'Uke jatuh telentang (Ukemi) sementara Tori langsung mengontrol pinggul & melangkah ke Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-o-goshi',
    name: 'O Goshi',
    subtitle: 'Major Hip Throw',
    category: 'judo',
    disciplines: ['kudo', 'gi'],
    defaultDiscipline: 'gi',
    kuzushiDirection: 'Maju-atas ke ujung jari kaki Uke',
    landingControl: 'Full Mount',
    summary:
      'Bantingan pinggul dasar: peluk pinggang lewat underhook, selipkan pinggul di depan perut Uke, angkat dengan lutut lalu putar ke matras.',
    keyCue:
      'Pinggul Tori harus berada lebih rendah dari pinggul Uke. Angkat memakai kekuatan lutut yang diluruskan, bukan membungkukkan punggung.',
    commonMistakes: [
      'Pinggul berdiri terlalu tinggi sehingga kaki hanya menjadi ganjalan kaku dan Uke tidak terangkat.',
      'Gagal menempelkan punggung rapat ke dada Uke sebelum memutar.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Selipkan tangan kanan sebagai underhook dalam ketiak melingkari pinggang Uke; tangan kiri kontrol lengan.',
        poseKey: 'tdGripUnderhook',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Off-Balance)',
        instruction:
          'Tarik lengan dan bahu Uke tajam maju-atas agar Uke jinjit ke ujung jari kaki dan beratnya terangkat.',
        poseKey: 'tdKuzushiForwardPull',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Masuk Pinggul)',
        instruction:
          'Putar badan 180°, tekuk lutut rendah di bawah pinggul Uke, angkat badannya menempel di punggungmu.',
        poseKey: 'oGoshi',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Lempar & Mount)',
        instruction:
          'Luruskan lutut dan putar bahu melempar Uke ke matras, lalu ikuti momentum langsung ke posisi Full Mount.',
        poseKey: 'tdKakeMount',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-ippon-seoi',
    name: 'Ippon Seoi Nage',
    subtitle: 'One-Arm Shoulder Throw',
    category: 'judo',
    disciplines: ['kudo', 'gi'],
    defaultDiscipline: 'gi',
    kuzushiDirection: 'Maju-atas diagonal ke bahu lempar',
    landingControl: 'Side Control',
    summary:
      'Jepit satu lengan Uke rapat di atas bahu, putar badan 180° dengan lutut rendah, lalu lempar Uke melambung melewati bahu.',
    keyCue:
      'Kunci lipatan siku kananmu rapat menjepit ketiak/lengan atas Uke tanpa memberi celah. Lihat ke arah lantai/kiri saat memutar melempar.',
    commonMistakes: [
      'Menarik kerah terlalu longgar sehingga punggung Uke terbuka dan rawan diambil Back Take di BJJ.',
      'Lutut terlalu lurus saat memutar masuk sehingga kehilangan daya ungkit.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Raih kerah dan lengan kanan Uke, jaga jarak rapat agar mudah menarik lurus ke depan.',
        poseKey: 'tdGripGi',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Off-Balance)',
        instruction:
          'Tarik kedua tangan tajam maju-atas hingga berat badan Uke berpindah ke ujung jari kaki.',
        poseKey: 'tdKuzushiForwardPull',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Jepit Bahu 180°)',
        instruction:
          'Lepas kerah, selipkan siku kanan mengapit lengan atas Uke, lalu putar punggung 180° dengan lutut menekuk rendah.',
        poseKey: 'ipponSeoi',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Lempar & Side Control)',
        instruction:
          'Lempar Uke melintasi bahu sampai mendarat Ukemi rata, jaga lengan Uke dan langsung tekan ke Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-uchi-mata',
    name: 'Uchi Mata',
    subtitle: 'Inner Thigh Throw',
    category: 'judo',
    disciplines: ['kudo', 'gi'],
    defaultDiscipline: 'gi',
    kuzushiDirection: 'Maju-berputar ke sudut depan kanan',
    landingControl: 'Full Mount',
    summary:
      'Tarik Uke maju ke ujung jari kaki, putar badan masuk seimbang di satu kaki tumpuan, lalu angkat paha dalam Uke tinggi-tinggi dengan kaki belakang.',
    keyCue:
      'Jadikan kepala & bahu seperti jungkat-jungkit: makin rendah kepala membungkuk ke depan, makin tinggi kaki penyapu mengangkat paha dalam Uke.',
    commonMistakes: [
      'Menyapu ke arah luar alih-alih menusuk lurus ke tengah paha dalam lawan.',
      'Menarik tangan terlalu lambat sehingga dada Uke tidak pernah kehilangan keseimbangan depan.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Dapatkan kontrol underhook atau kerah tinggi dan pegang erat lengan lawan (hikite).',
        poseKey: 'tdGripUnderhook',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Off-Balance)',
        instruction:
          'Putar & tarik Uke maju-atas sampai tumitnya terangkat dan tubuhnya miring ke depan.',
        poseKey: 'tdKuzushiForwardPull',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Angkat Paha Dalam)',
        instruction:
          'Berdiri kokoh di kaki kiri, bungkukkan torso sambil melentingkan kaki kanan tinggi menyapu paha dalam Uke.',
        poseKey: 'uchiMata',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Banting & Mount)',
        instruction:
          'Putar Uke melayang jatuh telentang ke matras, lalu ikuti putaran tangan untuk langsung mendarat di Full Mount.',
        poseKey: 'tdKakeMount',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-de-ashi-barai',
    name: 'De Ashi Barai',
    subtitle: 'Advancing Foot Sweep',
    category: 'judo',
    disciplines: ['kudo', 'gi'],
    defaultDiscipline: 'gi',
    kuzushiDirection: 'Menyamping memancing langkah kaki ringan Uke',
    landingControl: 'Side Control',
    summary:
      'Sapuan timing murni: pancing Uke melangkah ke samping, lalu sapu pergelangan kakinya tepat sebelum telapak kakinya menapak penuh di matras.',
    keyCue:
      'Timing adalah segalanya—sapu memakai telapak kaki melengkung tepat saat berat badan masih 50/50 di udara, barengi dengan tarikan tangan setir.',
    commonMistakes: [
      'Menyapu terlalu lambat setelah kaki Uke sudah menapak penuh dan menopang berat badan.',
      'Menendang tulang kering lawan alih-alih menyapu pergelangan kaki mendatar.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Pegang kerah dan lengan rileks agar mudah merasakan arah perpindahan langkah Uke.',
        poseKey: 'tdGripGi',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Pancing Langkah)',
        instruction:
          'Tarik kerah dan lengan menyamping untuk memancing kaki luar Uke melangkah ringan mengejar keseimbangan.',
        poseKey: 'tdKuzushiSideStep',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Sapu Pergelangan)',
        instruction:
          'Sesaat sebelum kaki Uke menapak lantai, sapu bagian luar pergelangan kakinya sejajar matras sambil menarik tangan berlawanan.',
        poseKey: 'deAshiBarai',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Jatuh & Kontrol)',
        instruction:
          'Kedua kaki Uke terlempar ke samping dan punggung mendarat di matras; Tori mengunci lengan lalu turun ke Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-tani-otoshi',
    name: 'Tani Otoshi',
    subtitle: 'Valley Drop',
    category: 'judo',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'gi',
    kuzushiDirection: 'Miring ke belakang-samping di sudut buta Uke',
    landingControl: 'Side Control',
    summary:
      'Dari body lock samping-belakang, jatuhkan badan ke samping di lantai sambil mengganjal kedua tumit belakang Uke sehingga ia roboh ke lembah kosong.',
    keyCue:
      'Selipkan kaki penyapu serendah mungkin di belakang kedua mata kaki Uke sambil duduk di pinggul samping—jangan pernah menabrakkan lutut Uke dari samping.',
    commonMistakes: [
      'Menjatuhkan berat badan ke lutut belakang lawan (berisiko cedera serius saat sparring).',
      'Jarak terlalu jauh sehingga gagal memutus postur pinggul Uke ke belakang.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Dapatkan posisi body lock / pelukan pinggang rapat dari sisi samping-belakang tubuh Uke.',
        poseKey: 'tdGripBodyLock',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Sudut Kosong)',
        instruction:
          'Tarik bahu dan pinggang Uke miring ke belakang-samping sehingga berat badannya menggantung di atas tumit.',
        poseKey: 'tdKuzushiSideStep',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Ganjal Rendah)',
        instruction:
          'Duduk/rebahkan badan ke samping sejajar matras sambil meluncurkan kaki rendah di belakang kedua tumit Uke.',
        poseKey: 'taniOtoshi',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Jatuh & Side Control)',
        instruction:
          'Tarik pinggang Uke jatuh tepat di samping badanmu (Ukemi), lalu segera naik memutar ke posisi Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-tomoe-nage',
    name: 'Tomoe Nage',
    subtitle: 'Stomach Sacrifice Throw → Mount',
    category: 'judo',
    disciplines: ['kudo', 'gi'],
    defaultDiscipline: 'gi',
    kuzushiDirection: 'Lurus maju ke depan atas melewati kepala Tori',
    landingControl: 'Full Mount',
    summary:
      'Bantingan pengorbanan klasik: tarik kerah kuat ke depan, rebahkan punggung ke matras, letakkan telapak kaki di perut/pinggul Uke, lalu lempar lurus ke Mount.',
    keyCue:
      'Jaga tumit kaki tumpu sedekat mungkin dengan pinggul saat duduk di matras. Tendang lurus ke atas melewati garis bahu, bukan menendang menjauh horizontal.',
    commonMistakes: [
      'Duduk terlalu jauh dari kaki Uke sehingga lutut tidak bisa menekuk untuk mengangkat beratnya.',
      'Melepas tarikan kerah terlalu cepat saat rebahan sehingga gagal melontarkan Uke melewati kepala.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Ambil dua grip kerah atas (atau kerah & lengan) yang kuat untuk mengontrol postur bahu Uke.',
        poseKey: 'tdGripGi',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Tarik Maju)',
        instruction:
          'Tarik Uke maju tajam hingga posturnya membungkuk ke depan dan berat badannya melayang di jari kaki.',
        poseKey: 'tdKuzushiForwardPull',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Kaki di Pinggul)',
        instruction:
          'Melangkah masuk di antara kaki Uke, rebahkan badan ke belakang sambil menempelkan telapak kaki di perut/pinggul bawah Uke.',
        poseKey: 'tomoeNage',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Lontar ke Mount)',
        instruction:
          'Luruskan kaki melontar Uke melewati kepala hingga mendarat telentang, ikuti gulingan langsung duduk di Full Mount.',
        poseKey: 'tdKakeMount',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },

  // =========================================================================
  // B. TAKEDOWN WRESTLING (6 TEKNIK — BJJ NO-GI, LUTA LIVRE, & KUDO)
  // =========================================================================
  {
    id: 'td-double-leg',
    name: 'Double Leg Takedown',
    subtitle: 'Blast / Turn-the-Corner Double',
    category: 'wrestling',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'nogi',
    kuzushiDirection: 'Turunkan level kepala & dorong diagonal melewati bahu',
    landingControl: 'Side Control',
    summary:
      'Level change dengan punggung lurus, tembak lutut depan menembus jarak, peluk kedua paha dengan kepala menempel rusuk, lalu dorong menyamping.',
    keyCue:
      'Kepala harus menempel erat di sisi rusuk/pinggang (ear to chest/ribs) dan pandangan lurus ke atas agar leher aman dari Guillotine.',
    commonMistakes: [
      'Membungkukkan punggung & menundukkan kepala ke tengah perut sehingga langsung masuk Guillotine.',
      'Mendorong lurus ke belakang tanpa memutar sudut (turn the corner).',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Bangun collar tie & inside tie untuk menguji reaksi tangan lawan sembari menjaga kuda-kuda rendah.',
        poseKey: 'tdGripCollarTie',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Sentak & Level Change)',
        instruction:
          'Sentak leher ke bawah hingga tangan lawan terangkat, lalu turunkan pinggul cepat di bawah garis dada Uke.',
        poseKey: 'tdKuzushiSnapLow',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Tembak & Peluk Paha)',
        instruction:
          'Tembak lutut depan menembus di antara kaki Uke, peluk erat kedua lutut/paha dengan kepala rapat di sisi rusuk.',
        poseKey: 'doubleLeg',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Turn the Corner)',
        instruction:
          'Melangkah kaki belakang dan dorong pinggul Uke menyamping hingga jatuh rata di matras, langsung amankan Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-single-leg',
    name: 'Single Leg (Running the Pipe)',
    subtitle: 'Single Leg Finish',
    category: 'wrestling',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'nogi',
    kuzushiDirection: 'Putar melingkar ke bawah seperti memutar keran air',
    landingControl: 'Side Control',
    summary:
      'Tangkap satu kaki Uke, jepit erat di antara kedua paha sambil menempelkan kepala di dada lawan, lalu putar bahu & mundur seperti memutar keran air.',
    keyCue:
      'Jepit pergelangan kaki lawan tinggi di ketiak dan tempelkan sisi pelipis tepat di dada Uke agar kepala tidak ditekan jatuh.',
    commonMistakes: [
      'Menarik kaki sendirian dengan lengan tanpa menjepitnya erat menggunakan lutut sendiri.',
      'Menundukkan kepala ke luar pinggul yang memberi ruang bagi counter Triangle atau Kimura.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Gunakan collar tie dan gerak kaki melingkar untuk memaksa kaki depan Uke menapak berat.',
        poseKey: 'tdGripCollarTie',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Sentak & Level Change)',
        instruction:
          'Sentak leher ke bawah untuk memaksa Uke menahan postur lalu drop level di samping kaki depannya.',
        poseKey: 'tdKuzushiSnapLow',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Jepit & Putar Keran)',
        instruction:
          'Tangkap satu kaki, jepit rapat di antara kedua pahamu, kepala di dada lawan, lalu putar mundur (running the pipe).',
        poseKey: 'singleLeg',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Jatuh & Kontrol)',
        instruction:
          'Kaki penopang Uke kehilangan pijakan hingga ia jatuh miring ke matras; langkah lewati kaki menuju Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-ankle-pick',
    name: 'Ankle Pick',
    subtitle: 'Collar Tie Ankle Pick',
    category: 'wrestling',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'nogi',
    kuzushiDirection: 'Tarik kepala turun-depan sambil dorong ke belakang tumit',
    landingControl: 'Side Control',
    summary:
      'Tarik tengkuk atau kerah ke bawah agar kaki depan Uke melangkah maju, lalu raih tumitnya dengan tangan bebas sambil mendorong kepala ke belakang.',
    keyCue:
      'Sertakan penurunan lutut tajam (drop knee) saat tangan menyambar tumit sehingga punggung tetap kuat dan jangkauan tangan bertambah jauh.',
    commonMistakes: [
      'Membungkuk dari pinggang saja tanpa menekuk lutut sehingga mudah ditekan ke bawah.',
      'Menarik pergelangan kaki tanpa mendorong bahu/kepala lawan ke arah berlawanan.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Kunci collar tie kuat (atau grip kerah silang di Gi) untuk memegang kendali kepala lawan.',
        poseKey: 'tdGripCollarTie',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Tarik Maju)',
        instruction:
          'Sentak leher ke bawah-samping sehingga kaki depan Uke otomatis melangkah maju dan terkunci beban.',
        poseKey: 'tdKuzushiSnapLow',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Sambar Tumit)',
        instruction:
          'Turunkan lutut cepat, raih belakang tumit Uke dengan tangan bebas sambil mendorong kepalanya diagonal ke belakang.',
        poseKey: 'anklePick',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Jatuh & Pass)',
        instruction:
          'Tarik tumit terangkat hingga Uke terduduk jatuh telentang, tahan kaki dan segera masuk ke Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-snapdown-gobehind',
    name: 'Snapdown → Go-Behind',
    subtitle: 'Collar Snap to Back Control',
    category: 'wrestling',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'nogi',
    kuzushiDirection: 'Vertikal tajam ke bawah menuju matras',
    landingControl: 'Back Control',
    summary:
      'Sentak tengkuk dan siku Uke tajam ke bawah hingga tangannya menyentuh matras, lalu putar cepat ke belakang untuk merebut kontrol punggung.',
    keyCue:
      'Gunakan seluruh berat badan dan langkah mundur saat menyentak (bukan tenaga lengan saja) agar kepala Uke benar-benar jatuh ke bawah pinggulnya.',
    commonMistakes: [
      'Menyentak lurus ke bawah sambil berdiri diam di depan sehingga kaki mudah disambar lawan.',
      'Terlambat melepas leher dan memutar sudut menuju punggung ketika Uke mulai bangkit.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Pegang belakang kepala (collar tie) dan siku lawan agar kedua tangannya terbuka dari pertahanan.',
        poseKey: 'tdGripCollarTie',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Persiapan Sentak)',
        instruction:
          'Mundurkan kaki seperempat langkah sambil memberi tekanan vertikal agar Uke menarik beban ke bawah.',
        poseKey: 'tdKuzushiSnapLow',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Snapdown Tajam)',
        instruction:
          'Sentak tengkuk dan siku Uke tajam ke lantai sampai kedua telapak tangannya menempel di matras.',
        poseKey: 'snapdown',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Go-Behind ke Punggung)',
        instruction:
          'Tahan bahu dengan dada dan putar cepat ke belakang pinggul Uke untuk mengunci Seatbelt & kontrol punggung.',
        poseKey: 'tdKakeBackControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-arm-drag-trip',
    name: 'Arm Drag → Inside Trip',
    subtitle: 'Arm Drag to Back / Trip',
    category: 'wrestling',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'nogi',
    kuzushiDirection: 'Menyilang horizontal membuka sisi punggung Uke',
    landingControl: 'Back Control',
    summary:
      'Sentak pergelangan dan triceps lawan menyilang melewati tubuh untuk membuka punggung, lalu ganjal kaki dalamnya untuk menjatuhkan ke kontrol belakang.',
    keyCue:
      'Gerakkan tubuhmu melewati bahu yang ditarik—tarik lawan ke samping sekaligus melangkah maju mengisi ruang kosong di belakang ketiaknya.',
    commonMistakes: [
      'Menarik lengan lurus ke belakang dada alih-alih menyilang diagonal keluar tubuh.',
      'Gagal menempelkan dada ke belakang bahu lawan sehingga Uke bisa berputar kembali menghadapmu.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Raih pergelangan tangan lawan dan tempelkan tangan lain pada grip leher/lengan untuk memicu dorongan.',
        poseKey: 'tdGripCollarTie',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Sentak Menyilang)',
        instruction:
          'Tarik pergelangan tangan dan triceps Uke menyilang melewati dadamu untuk memutar bahunya terbuka.',
        poseKey: 'tdKuzushiArmCross',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Sudut & Inside Trip)',
        instruction:
          'Melangkah dalam di sisi luar bahu Uke sambil mengganjal kaki dalamnya untuk meruntuhkan tumpuannya.',
        poseKey: 'armDrag',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Kunci Punggung)',
        instruction:
          'Ikuti jatuhan Uke ke lantai dan segera lingkarkan lengan Seatbelt mengamankan Back Control.',
        poseKey: 'tdKakeBackControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-body-lock',
    name: 'Body Lock Takedown',
    subtitle: 'Gable Grip Waist Lock Trip',
    category: 'wrestling',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'nogi',
    kuzushiDirection: 'Tarik pinggul ke dalam lalu miringkan ke samping',
    landingControl: 'Side Control',
    summary:
      'Kunci gable grip rapat di pinggang lawan, rapatkan pinggulmu di bawah pinggulnya, lalu jatuhkan ke samping sambil mengganjal kaki luarnya.',
    keyCue:
      'Kunci dahi/pelipis tepat di dada atas atau samping rahang Uke dan arahkan kedua bahu menyamping seperti memeras handuk.',
    commonMistakes: [
      'Pinggul berjarak terlalu jauh dari pinggul Uke sehingga lawan mudah membalas dengan Uchi Mata/Whizzer.',
      'Mengaitkan jari dengan saling menyilang (S-grip longgar) dibanding gable grip padat.',
    ],
    steps: [
      {
        title: '1. Grip & Setup',
        instruction:
          'Tutup jarak rapat dada-ke-dada dan kunci gable grip di sekitar pinggang bawah Uke.',
        poseKey: 'tdGripBodyLock',
        durationMs: 1650,
        phaseShortLabel: 'Grip',
      },
      {
        title: '2. Kuzushi (Pecah Postur)',
        instruction:
          'Tarik pinggul Uke erat ke depan sambil mendorong dadanya dengan bahu dan kepala agar tubuhnya melengkung.',
        poseKey: 'tdKuzushiBodySqueeze',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Trip Luar & Putar)',
        instruction:
          'Pasang kaki luar mengganjal langkah Uke sambil memutar tubuh atasnya jatuh diagonal ke samping.',
        poseKey: 'tdBodyLockTrip',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Mendarat Side Control)',
        instruction:
          'Uke jatuh miring/telentang ke matras; tetap rapatkan berat badan dan mendarat langsung di Side Control.',
        poseKey: 'tdKakeSideControl',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },

  // =========================================================================
  // C. PERTAHANAN TAKEDOWN (2 TEKNIK WAJIB)
  // =========================================================================
  {
    id: 'td-sprawl',
    name: 'Sprawl',
    subtitle: 'Counter Double / Single Leg',
    category: 'defense',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'nogi',
    kuzushiDirection: 'Mundurkan kaki & tekan beban berat ke punggung Uke',
    landingControl: 'Front Headlock',
    summary:
      'Pertahanan utama terhadap tembakan kaki: lempar kedua kaki cepat ke belakang, tekan pinggul berat ke bahu/punggung lawan, lalu kunci Front Headlock.',
    keyCue:
      'Hantamkan pinggul (hips) tajam ke atas bahu/belakang leher lawan dengan jari kaki terbuka mengait lantai—bukan sekadar melompat mundur.',
    commonMistakes: [
      'Menarik lutut ke atas tanpa meluruskan pinggul ke bawah sehingga Uke tetap mampu menangkap kaki.',
      'Kedua tangan sibuk menahan lutut sendiri dan lupa menahan kepala lawan.',
    ],
    steps: [
      {
        title: '1. Grip & Setup (Deteksi Serangan)',
        instruction:
          'Begitu Uke melakukan level change menembak kaki, segera turunkan kedua tangan menghadang bahu & kepala.',
        poseKey: 'tdDefenseThreat',
        durationMs: 1650,
        phaseShortLabel: 'Setup',
      },
      {
        title: '2. Kuzushi (Reaksi Sprawl)',
        instruction:
          'Dorong kepala lawan menjauh ke bawah sambil mulai melempar berat pinggul ke belakang.',
        poseKey: 'tdKuzushiSprawlReact',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Sprawl Berat)',
        instruction:
          'Lempar kedua kaki lurus jauh ke belakang, ratakan pinggul menghimpit punggung dan bahu atas Uke ke lantai.',
        poseKey: 'sprawl',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Front Headlock)',
        instruction:
          'Uke tertekan jatuh di lutut/perut; segera kunci chin strap / Front Headlock untuk serangan balik (Guillotine atau Go-Behind).',
        poseKey: 'tdKakeFrontHeadlock',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
  {
    id: 'td-whizzer',
    name: 'Whizzer / Overhook Defense',
    subtitle: 'Single Leg & Body Lock Counter',
    category: 'defense',
    disciplines: ['kudo', 'gi', 'nogi'],
    defaultDiscipline: 'nogi',
    kuzushiDirection: 'Putar pinggul menjauh & cungkil bahu dalam Uke ke bawah',
    landingControl: 'Posture Reset',
    summary:
      'Masukkan overhook kuat saat lawan mencoba single leg atau body lock untuk memutus putaran pinggulnya sekaligus membuka peluang serangan balik.',
    keyCue:
      'Kaitkan siku kanan sedalam mungkin mengunci ketiak Uke, tarik ke atas sambil memutar pinggul menyamping dan mendorong kepala Uke menjauh.',
    commonMistakes: [
      'Menaruh tangan luar saja di punggung tanpa mengunci bahu/ketiak dalam (overhook dangkal).',
      'Berdiri menghadap lurus ke dada lawan sehingga lutut masih mudah didorong masuk.',
    ],
    steps: [
      {
        title: '1. Grip & Setup (Hadang Tembakan)',
        instruction:
          'Saat Uke menempel masuk ke kaki atau pinggang, segera turunkan sudut tubuh & siapkan tangan dalam.',
        poseKey: 'tdDefenseThreat',
        durationMs: 1650,
        phaseShortLabel: 'Setup',
      },
      {
        title: '2. Kuzushi (Cungkil Overhook)',
        instruction:
          'Masukkan lengan kanan mengait ketiak Uke (Whizzer) dan mulai mengungkit bahunya untuk mematahkan drive maju.',
        poseKey: 'tdKuzushiWhizzerPry',
        durationMs: 1750,
        phaseShortLabel: 'Kuzushi',
      },
      {
        title: '3. Tsukuri (Putar Pinggul & Frame)',
        instruction:
          'Putar pinggul menyamping menjauh dari Uke sambil tangan bebas mendorong dahi/kepala Uke turun ke matras.',
        poseKey: 'tdWhizzerEntry',
        durationMs: 1850,
        phaseShortLabel: 'Tsukuri',
      },
      {
        title: '4. Kake (Lepas & Reset Postur)',
        instruction:
          'Cengkeraman kaki Uke terlepas dan ia terdorong kehilangan keseimbangan; Tori kembali ke stance dominan siap menyerang.',
        poseKey: 'tdKakeWhizzerBreak',
        durationMs: 1800,
        phaseShortLabel: 'Kake',
      },
    ],
  },
];

export function getTakedownById(id: string): TakedownTechnique | undefined {
  return TAKEDOWN_TECHNIQUES.find((t) => t.id === id);
}

export function takedownToSequence(
  tech: TakedownTechnique,
  overrideDiscipline?: Discipline
): ViewportSequence {
  return {
    id: `takedown-${tech.id}`,
    title: `${tech.name} (${tech.subtitle})`,
    subtitle:
      tech.category === 'judo'
        ? 'Bantingan Judo & Dogi'
        : tech.category === 'wrestling'
          ? 'Takedown Wrestling'
          : 'Pertahanan Takedown',
    discipline: overrideDiscipline ?? tech.defaultDiscipline,
    viewportMode: 'tatami',
    phaseLabels: TAKEDOWN_PHASE_LABELS,
    steps: tech.steps,
  };
}
