import type { KihonTechnique, SequenceStep, ViewportSequence } from '../types/dojo';

export const KIHON_PHASE_LABELS = [
  '1. Stance',
  '2. Chamber',
  '3. Impact & Pivot',
  '4. Recoil',
];

const ks = (
  phaseShortLabel: string,
  title: string,
  instruction: string,
  poseKey: string,
  durationMs: number,
  extra?: { pivotNote?: string; contactNote?: string }
): SequenceStep => ({
  phaseShortLabel,
  title,
  instruction,
  poseKey,
  durationMs,
  pivotNote: extra?.pivotNote,
  contactNote: extra?.contactNote,
});

export const KIHON_TECHNIQUES: KihonTechnique[] = [
  // =========================================================================
  // A. TEKNIK TENDANGAN DASAR (8 Teknik Wajib)
  // =========================================================================
  {
    id: 'kihon-mae-geri',
    name: 'Mae Geri (Front Kick / Teep)',
    japaneseName: '前蹴り',
    group: 'kick',
    contactPoint: 'Bola Kaki (Chusoku)',
    targetZone: 'Perut / Ulu Hati',
    pivotAngle: '45°',
    summary:
      'Tendangan dorong lurus paling fundamental di Kudo untuk menghentikan langkah maju lawan dan menjaga jarak serang.',
    keyCue: 'Angkat lutut lebih tinggi dari target sebelum meluruskan betis, lalu tarik kembali lutut di jalur yang sama.',
    commonMistakes: [
      'Menendang mengayun dari bawah seperti sepak bola sehingga mudah ditangkap atau di-check lawan.',
      'Jari kaki tidak ditarik ke belakang (rawan cedera patah jari saat mengenai siku atau pinggul lawan).',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Kuda-kuda Siap)',
        'Berdiri seimbang dengan lutut sedikit ditekuk, berat badan 50/50, dan kedua tangan rapat melindungi rahang/visor SuperSafe.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Angkat Lutut Tinggi)',
        'Angkat lutut kaki belakang setinggi dada dengan tumit dekat bokong. Putar kaki tumpuan sedikit keluar (≈45°) untuk membuka pinggul.',
        'kihonMaeChamber',
        1600,
        { pivotNote: 'Siap pivot 45°', contactNote: 'Tarik jari kaki (chusoku)' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Dorong Bola Kaki)',
        'Dorong pinggul lurus ke depan sambil meluruskan kaki. Kontak menggunakan bola kaki (chusoku) tepat ke ulu hati lawan dengan jari kaki tertarik ke atas.',
        'kihonMaeImpact',
        1800,
        { pivotNote: 'Pivot tumpuan 45°', contactNote: 'Bola kaki kanan → Perut' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tarik Lutut & Kembali ke Guard)',
        'Tarik kembali lutut rapat sebelum menurunkan kaki ke posisi kuda-kuda semula. Pastikan kedua tangan tetap menempel di pelipis.',
        'kihonRecoilKick',
        1400
      ),
    ],
  },
  {
    id: 'kihon-low-kick',
    name: 'Gedan Mawashi Geri (Low Kick)',
    japaneseName: '下段回し蹴り',
    group: 'kick',
    contactPoint: 'Tulang Kering (Shin)',
    targetZone: 'Paha Luar Depan',
    pivotAngle: '90°',
    summary:
      'Senjata utama Kudo & Dutch Kickboxing untuk merusak tumpuan kaki lawan dengan tebasan tulang kering ke paha luar.',
    keyCue: 'Langkah kaki depan serong keluar 45° terlebih dahulu agar pinggul bisa memotong lurus masuk ke paha lawan.',
    commonMistakes: [
      'Kaki tumpuan tidak berputar (kaku menghadap depan) sehingga sendi lutut terpelintir dan rawan cedera.',
      'Tangan pelindung turun saat menendang sehingga wajah helm SuperSafe terbuka terhadap counter straight kanan.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Jarak Tendangan)',
        'Jaga jarak menengah dengan bahu rileks, dagu masuk ke dada, dan pandangan terkunci ke paha depan lawan.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Langkah Luar 45°)',
        'Langkahkan kaki depan serong 45° ke luar garis tengah lawan sambil mulai mengangkat lutut belakang.',
        'kihonLowChamber',
        1600,
        { pivotNote: 'Langkah & pivot awal 45°', contactNote: 'Siapkan tulang kering kanan' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Tebas Paha Luar)',
        'Putar kaki tumpuan hingga 90° dan balikkan pinggul penuh menghantam paha luar lawan dengan tulang kering bagian bawah. Tangan kiri tetap di dagu!',
        'kihonLowImpact',
        1800,
        { pivotNote: 'Pivot tumpuan 90°', contactNote: 'Tulang kering kanan → Paha luar' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Kembalikan Pinggul)',
        'Tarik tulang kering cepat pulang ke belakang sambil memutar balik pinggul dan mendaratkan kaki stabil di guard.',
        'kihonRecoilKick',
        1400
      ),
    ],
  },
  {
    id: 'kihon-body-kick',
    name: 'Chudan Mawashi Geri (Body Kick)',
    japaneseName: '中段回し蹴り',
    group: 'kick',
    contactPoint: 'Tulang Kering (Shin)',
    targetZone: 'Rusuk / Perut Samping',
    pivotAngle: '180°',
    summary:
      'Tendangan memutar penuh ke tengah tubuh yang mengandalkan rotasi pinggul horizontal dan ayunan lengan penendang.',
    keyCue: 'Bayangkan menendang menembus target lurus ke sisi berlawanan, bukan sekadar menempel di permukaan rusuk.',
    commonMistakes: [
      'Menahan lengan sisi penendang di depan dada sehingga tenaga rotasi pinggul terpotong hampir separuh.',
      'Menendang memakai punggung kaki alih-alih tulang kering (mudah cedera bila bertemu siku lawan).',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Siap Rotasi)',
        'Pastikan jarak cukup untuk mengayunkan tulang kering penuh ke garis rusuk lawan.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Buka Pinggul & Pivot 90°)',
        'Langkahkan kaki tumpuan keluar, putar tumit mengarah ke lawan (90°), dan angkat lutut belakang sejajar pinggang.',
        'kihonBodyChamber',
        1600,
        { pivotNote: 'Pivot awal 90°', contactNote: 'Pinggul mulai memutar' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Ayun Horizontal 180°)',
        'Putar kaki tumpuan 90°–180°, lemparkan lengan kanan ke bawah-belakang untuk torsi maksimal, dan sabet rusuk lawan dengan tulang kering.',
        'kihonBodyImpact',
        1800,
        { pivotNote: 'Pivot tumpuan 180°', contactNote: 'Tulang kering kanan → Rusuk' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tarik & Kunci Guard)',
        'Bawa kembali kaki kanan ke posisi belakang dengan cepat sembari mengembalikan lengan kanan ke pelipis.',
        'kihonRecoilKick',
        1400
      ),
    ],
  },
  {
    id: 'kihon-high-kick',
    name: 'Jodan Mawashi Geri (High Kick)',
    japaneseName: '上段回し蹴り',
    group: 'kick',
    contactPoint: 'Tulang Kering / Punggung Kaki',
    targetZone: 'Samping Helm SuperSafe',
    pivotAngle: '180°',
    summary:
      'Tendangan kepala tinggi khas Kyokushin & Kudo yang menyasar blind spot samping helm SuperSafe lawan.',
    keyCue: 'Condongkan tubuh atas lebih dalam ke sisi berlawanan (counterbalance) agar kaki terangkat ringan dan seimbang.',
    commonMistakes: [
      'Menjaga torso terlalu tegak sehingga kaki sulit naik dan pinggul belakang terasa kaku.',
      'Kaki tumpuan tidak berputar penuh 180° sehingga tendangan miring ke bawah dan kehilangan tenaga.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Ukur Jarak Kepala)',
        'Jaga jarak sedikit lebih jauh dari low kick dan pastikan guard kedua tangan tinggi di sisi helm.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Lutut Tinggi & Torso Miring)',
        'Pivot kaki tumpuan, angkat lutut tinggi melewati tinggi pinggang lawan, dan mulai miringkan torso ke samping sebagai penyeimbang.',
        'kihonHighChamber',
        1600,
        { pivotNote: 'Pivot 135° menuju 180°', contactNote: 'Arahkan lutut ke tinggi kepala' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Sabet Helm SuperSafe)',
        'Putar tumpuan penuh 180°, lecutkan betis tinggi menghantam sisi samping helm SuperSafe lawan dengan tulang kering/punggung kaki.',
        'kihonHighImpact',
        1800,
        { pivotNote: 'Pivot tumpuan penuh 180°', contactNote: 'Tulang kering kanan → Helm' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Jaga Keseimbangan & Kembali)',
        'Tarik kembali lutut tinggi sebelum menurunkan kaki supaya tidak tersandung atau terkena sweep kaki tumpu.',
        'kihonRecoilKick',
        1400
      ),
    ],
  },
  {
    id: 'kihon-inside-low-kick',
    name: 'Inside Low Kick (Uchi Mawashi Geri)',
    japaneseName: '内回し蹴り',
    group: 'kick',
    contactPoint: 'Tulang Kering Kiri (Shin)',
    targetZone: 'Paha Dalam Kaki Depan',
    pivotAngle: '45°',
    summary:
      'Tendangan cepat kaki depan yang menyasar bagian dalam paha lawan untuk membuka kuda-kuda dan menyiapkan kombinasi cross.',
    keyCue: 'Angkat lutut kaki depan cepat sambil sedikit memutar tumit belakang ke luar 45° untuk menambah jangkauan pinggul.',
    commonMistakes: [
      'Menjulurkan kepala maju ke depan saat menendang kaki dalam sehingga mudah terkena jab counter.',
      'Menendang terlalu rendah mengenai lutut lawan bukannya otot paha dalam bagian atas.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Posisi Siap Kaki Depan)',
        'Kurangi sedikit beban di kaki depan agar dapat terangkat seketika tanpa aba-aba.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Angkat Lutut Depan)',
        'Tarik lutut kiri naik ke atas sedikit menyilang keluar sementara kaki tumpuan belakang siap berputar.',
        'kihonInsideChamber',
        1600,
        { pivotNote: 'Siap pivot belakang 45°', contactNote: 'Targetkan paha dalam' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Sabet Paha Dalam)',
        'Putar pinggul cepat ke dalam, sabet bagian dalam paha depan lawan dengan tulang kering kiri sementara tangan kanan menempel di dagu.',
        'kihonInsideImpact',
        1800,
        { pivotNote: 'Pivot kaki belakang 45°', contactNote: 'Tulang kering kiri → Paha dalam' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tarik Kembali ke Stance)',
        'Tarik kaki depan langsung ke posisinya semula dan bersiap menutup dengan cross kanan.',
        'kihonRecoilKickLead',
        1400
      ),
    ],
  },
  {
    id: 'kihon-yoko-geri',
    name: 'Yoko Geri (Side Kick)',
    japaneseName: '横蹴り',
    group: 'kick',
    contactPoint: 'Sisi Luar Telapak / Tumit',
    targetZone: 'Rusuk / Ulu Hati',
    pivotAngle: '180°',
    summary:
      'Tendangan dorong menyamping bertenaga sangat besar yang menembus jarak dan mematahkan momentum maju lawan.',
    keyCue: 'Rapatkan lutut melintang ke dada dan putar tumit kaki tumpuan 180° menunjuk langsung ke arah lawan.',
    commonMistakes: [
      'Menghadap terlalu depan (gagal menyampingkan pinggul) sehingga menjadi tendangan depan yang lemah.',
      'Kaki tumpuan terkunci tidak berputar sehingga jangkauan pendek dan pinggul terasa terjepit.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Siap Putar Samping)',
        'Buka sudut sedikit lebih menyamping agar tubuh mudah berporos ke samping kanan.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Lutut Rapat ke Dada & Pivot)',
        'Putar kaki tumpuan 180° dengan tumit mengarah ke lawan. Lipat lutut kanan rapat menyamping di depan dada dengan mata mengunci target.',
        'kihonYokoChamber',
        1600,
        { pivotNote: 'Pivot penuh 180°', contactNote: 'Kunci mata & arah tumit' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Dorong Tumit Lurus)',
        'Dorong pinggul dan luruskan kaki kanan horizontal tepat ke rusuk/ulu hati lawan memakai sisi luar telapak kaki (sokuto) atau tumit.',
        'kihonYokoImpact',
        1800,
        { pivotNote: 'Tumpuan terkunci 180°', contactNote: 'Tumit/Sokuto kanan → Rusuk' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tarik Lutut Menyamping)',
        'Tarik kembali lutut rapat ke dada sebelum menurunkan kaki ke matras agar tidak mudah ditangkap lawan.',
        'kihonRecoilKick',
        1400
      ),
    ],
  },
  {
    id: 'kihon-ushiro-geri',
    name: 'Ushiro Geri (Spinning Back Kick)',
    japaneseName: '後ろ蹴り',
    group: 'kick',
    contactPoint: 'Tumit (Kakato)',
    targetZone: 'Perut / Ulu Hati',
    pivotAngle: '180°',
    summary:
      'Tendangan belakang berputar dengan daya tembus paling eksplosif di karate dan Kudo, sangat tajam menghukum lawan yang maju.',
    keyCue: 'Wajib menoleh melewati bahu terlebih dahulu (spotting) sebelum menembakkan tumit lurus ke belakang.',
    commonMistakes: [
      'Memutar buta tanpa melihat target terlebih dahulu sehingga tendangan meleset ke samping dan membuka punggung.',
      'Mengayunkan kaki melebar ke samping (hook kick) bukannya menusuk lurus ke belakang seperti tendangan keledai.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Siap Poros Belakang)',
        'Posisikan kaki depan stabil sebagai poros putaran dan pastikan jarak menengah-jauh dari lawan.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Spotting Lewat Bahu)',
        'Putar kaki tumpuan 180°, balikkan punggung, lihat target melewati bahu kanan terlebih dulu, dan tarik lutut kanan rapat ke perut.',
        'kihonUshiroChamber',
        1600,
        { pivotNote: 'Pivot poros 180°', contactNote: 'Wajib spotting lewat bahu' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Tembak Tumit Lurus)',
        'Dorong tumit kaki kanan lurus ke belakang tepat ke ulu hati lawan dengan pinggul sejajar lantai dan bahu menjaga keseimbangan.',
        'kihonUshiroImpact',
        1800,
        { pivotNote: 'Tumpuan poros 180°', contactNote: 'Tumit kanan → Ulu hati' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tarik Kaki & Balik Hadap)',
        'Tarik kembali lutut rapat dan tuntaskan putaran pulang menghadap lawan dengan guard rapat.',
        'kihonRecoilKick',
        1400
      ),
    ],
  },
  {
    id: 'kihon-hiza-geri',
    name: 'Hiza Geri (Knee Strike)',
    japaneseName: '膝蹴り',
    group: 'kick',
    contactPoint: 'Lutut (Hiza)',
    targetZone: 'Ulu Hati / Perut',
    pivotAngle: '45°',
    summary:
      'Serangan jarak dekat mematikan di Kudo saat clinch: memadukan tarikan leher/kerah ke bawah dengan dorongan pinggul tajam ke depan.',
    keyCue: 'Arahkan ujung jari kaki ke bawah agar otot paha menegang padat dan dorong pinggul maju—bukan sekadar mengangkat lutut ke atas.',
    commonMistakes: [
      'Hanya mengangkat lutut lurus ke atas tanpa mendorong pinggul ke depan sehingga impact dangkal.',
      'Ujung jari kaki dibiarkan mengarah ke atas (rileks) membuat kekuatan tusukan lutut jauh berkurang.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Siap Masuk Clinch)',
        'Tutup jarak masuk ke pocket dengan kedua tangan aktif siap meraih tengkuk atau kerah dogi lawan.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Clinch & Tarik Turun)',
        'Kunci kedua kerah/tengkuk lawan, tarik posturnya menunduk, dan geser berat ke kaki tumpuan depan (ujung kaki belakang mulai mengarah ke bawah).',
        'kihonHizaChamber',
        1600,
        { pivotNote: 'Siap pivot tumpuan 45°', contactNote: 'Jari kaki kanan menunjuk ke bawah' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Dorong Pinggul Tajam)',
        'Dorong pinggul ke depan secara eksplosif sambil sedikit merebahkan torso ke belakang. Tusukkan lutut kanan ke ulu hati dengan jari kaki menuding ke bawah.',
        'kihonHizaImpact',
        1800,
        { pivotNote: 'Pivot tumpuan 45°', contactNote: 'Lutut kanan → Ulu hati' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Kembalikan Kaki & Frame)',
        'Turunkan kaki kanan mantap ke belakang sambil tetap menjaga kontrol clinch atau membuat jarak aman.',
        'kihonRecoilKick',
        1400
      ),
    ],
  },

  // =========================================================================
  // B. TEKNIK PUKULAN & SIKU DASAR (5 Teknik Wajib)
  // =========================================================================
  {
    id: 'kihon-jab',
    name: 'Jab (Kiri Lurus)',
    japaneseName: '刻み突き / ジャブ',
    group: 'strike',
    contactPoint: 'Buku Jari Kiri (Seiken)',
    targetZone: 'Tengah Visor Helm',
    pivotAngle: '45°',
    summary:
      'Pukulan pembuka terpenting untuk mengukur jarak, mengganggu ritme, dan menutup bidang pandang kaca helm SuperSafe lawan.',
    keyCue: 'Angkat bahu kiri menempel dagu saat meluruskan lengan dan tarik kembali di jalur lurus yang sama secepat mungkin.',
    commonMistakes: [
      'Menarik tangan kanan menjauh dari rahang (guard terbuka) setiap kali melempar jab.',
      'Menurunkan siku kiri ke bawah sebelum memukul sehingga pukulan mudah terbaca lawan.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Guard Rapat)',
        'Kedua tangan menempel tinggi di pelipis, dagu tertunduk aman, siku rapat menutup tulang rusuk.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Beban Kaki Depan & Bahu Siap)',
        'Geser sedikit langkah depan (step-in) tanpa membuka siku. Putar kepalan mulai mengarah lurus ke visor lawan.',
        'kihonJabChamber',
        1500,
        { pivotNote: 'Siap pivot langkah 45°', contactNote: 'Jaga tangan kanan di dagu' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Ekstensi Penuh)',
        'Luruskan lengan kiri penuh dengan memutar kepalan telapak menghadap ke bawah. Bahu kiri otomatis melindungi dagu, pivot kecil 45° pada kaki depan.',
        'kihonJabImpact',
        1700,
        { pivotNote: 'Pivot kaki depan 45°', contactNote: 'Buku jari kiri → Visor' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Snap-Back ke Guard)',
        'Tarik tangan kiri kembali secepat kilat menempel pelipis untuk langsung siap memblok atau menyambung dengan cross.',
        'kihonRecoilPunch',
        1400
      ),
    ],
  },
  {
    id: 'kihon-cross',
    name: 'Cross (Kanan Lurus)',
    japaneseName: '逆突き / ストレート',
    group: 'strike',
    contactPoint: 'Buku Jari Kanan (Seiken)',
    targetZone: 'Tengah Visor Helm',
    pivotAngle: '90°',
    summary:
      'Pukulan tenaga penuh tangan belakang yang lahir dari rantai kinetik: pivot kaki belakang → rotasi pinggul → ekstensi bahu.',
    keyCue: 'Seperti memadamkan puntung rokok dengan bola kaki belakang saat pinggul berputar penuh menghadap target.',
    commonMistakes: [
      'Hanya mengandalkan dorongan otot bahu tanpa memutar telapak kaki belakang dan pinggul.',
      'Condong terlalu jauh melewati lutut kaki depan sehingga kehilangan keseimbangan dan rawan kena counter.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Siap Transfer Berat)',
        'Pastikan tumit belakang sedikit terangkat hidup (pegas) agar siap berputar seketika.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Buka Poros Pinggul)',
        'Isi energi ringan pada kaki belakang dan jaga tangan kiri siap menarik kembali ke pipi sebagai penyeimbang.',
        'kihonCrossChamber',
        1500,
        { pivotNote: 'Siap pivot belakang 90°', contactNote: 'Tumit belakang terangkat' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Rotasi Pinggul Penuh)',
        'Putar bola kaki belakang 90°, transfer berat badan ke kaki depan, dan tembakkan tangan kanan lurus ke tengah wajah dengan bahu melindungi dagu.',
        'kihonCrossImpact',
        1800,
        { pivotNote: 'Pivot kaki belakang 90°', contactNote: 'Buku jari kanan → Visor' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tarik Bahu & Reset Berat)',
        'Kembalikan berat badan 50/50 dan tarik tangan kanan cepat melewati jalur lurus menuju dagu.',
        'kihonRecoilPunch',
        1400
      ),
    ],
  },
  {
    id: 'kihon-hook',
    name: 'Hook (Kiri Sejajar Lantai)',
    japaneseName: 'フック',
    group: 'strike',
    contactPoint: 'Buku Jari Kiri (Seiken)',
    targetZone: 'Sisi Samping Helm SuperSafe',
    pivotAngle: '90°',
    summary:
      'Pukulan memotong melingkar jarak pendek-menengah yang ideal menargetkan zona blind spot samping helm SuperSafe.',
    keyCue: 'Kunci sudut siku 90° sejajar lantai dan gunakan putaran pinggul serta pivot kaki depan sebagai mesin tenaga.',
    commonMistakes: [
      'Menarik tangan terlalu jauh ke belakang (telegraphing) sebelum mengayunkan hook.',
      'Meluruskan siku lebar sehingga pukulan menjadi tamparan lemah dan rawan membuat bahu cedera.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Jarak Pendek-Menengah)',
        'Pastikan siku rapat dan beban badan siap berpindah ke sisi kiri lalu memutar ke kanan.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Muat Berat Kaki Depan)',
        'Putar sedikit bahu kiri ke depan untuk memuat pegas pinggul sementara tangan kanan terkunci rapat di pipi kanan.',
        'kihonHookChamber',
        1500,
        { pivotNote: 'Siap pivot depan 90°', contactNote: 'Siku siap terkunci 90°' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Siku 90° Sejajar Lantai)',
        'Putar tumit kaki depan 90° keluar, gerakkan pinggul dan torso bersama siku tertekuk 90° sejajar bahu memotong samping helm lawan.',
        'kihonHookImpact',
        1800,
        { pivotNote: 'Pivot kaki depan 90°', contactNote: 'Buku jari kiri → Samping helm' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tutup Kembali Garis Tengah)',
        'Tarik siku kembali rapat ke rusuk dan lindungi dagu kanan-kiri seketika.',
        'kihonRecoilPunch',
        1400
      ),
    ],
  },
  {
    id: 'kihon-uppercut',
    name: 'Uppercut (Kanan Naik)',
    japaneseName: 'アッパーカット',
    group: 'strike',
    contactPoint: 'Buku Jari Kanan (Seiken)',
    targetZone: 'Bawah Dagu / Celah Guard',
    pivotAngle: '90°',
    summary:
      'Pukulan vertikal menembus celah tengah guard lawan, sangat efektif mematahkan postur helm SuperSafe dari bawah.',
    keyCue: 'Turunkan sedikit bahu dengan lutut menekuk (tanpa membungkuk punggung), lalu ledakkan tenaga dari lantai ke atas.',
    commonMistakes: [
      'Membungkukkan punggung dan menjatuhkan tangan terlalu rendah di dekat pinggang sehingga dagu terbuka lebar.',
      'Hanya menggerakkan lengan atas ke depan alih-alih mendorong dari lutut dan rotasi pinggul.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Jarak Pocket)',
        'Masuk cukup dekat di depan guard lawan dengan tulang belakang tetap lurus.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Turunkan Bahu & Tekuk Lutut)',
        'Tekuk kedua lutut sedikit dan turunkan bahu kanan tanpa membungkuk berlebihan. Kepalan sedikit menghadap ke atas dekat rusuk.',
        'kihonUpperChamber',
        1600,
        { pivotNote: 'Siap pivot belakang 90°', contactNote: 'Jaga dagu & tangan kiri' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Dorong Kaki ke Atas)',
        'Dorong lantai menggunakan kaki belakang sambil memutar pinggul 90°, luncurkan kepalan kanan vertikal masuk tepat di bawah dagu visor.',
        'kihonUpperImpact',
        1800,
        { pivotNote: 'Pivot kaki belakang 90°', contactNote: 'Buku jari kanan → Bawah dagu' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tarik Cepat ke Rahang)',
        'Segera tarik kepalan lurus kembali ke pipi kanan tanpa membiarkan lengan tertahan di depan dada.',
        'kihonRecoilPunch',
        1400
      ),
    ],
  },
  {
    id: 'kihon-hiji-uchi',
    name: 'Hiji Uchi (Horizontal Elbow)',
    japaneseName: '肘打ち (横肘)',
    group: 'strike',
    contactPoint: 'Ujung Siku Kanan (Hiji)',
    targetZone: 'Rahang / Samping Helm',
    pivotAngle: '90°',
    summary:
      'Serangan siku tajam jarak sangat pendek (pocket/clinch) yang menjadi pembeda keras dalam aturan full-contact Kudo.',
    keyCue: 'Rapatkan kepalan tangan ke dada sendiri agar sudut tulang siku menjadi runcing seperti pisau sejajar lantai.',
    commonMistakes: [
      'Membuka telapak tangan jauh dari dada sehingga sudut siku melebar dan tenaga benturan menjadi tumpul.',
      'Menyerang dari jarak terlalu jauh yang hanya menyerempet udara dan membuat keseimbangan jatuh ke depan.',
    ],
    steps: [
      ks(
        '1. Stance',
        '1. Stance (Masuk Jarak Sangat Pendek)',
        'Pastikan jarak sudah sangat rapat (jarak lengan bawah) sehingga siku dapat menembus bersih rahang lawan.',
        'kihonStance',
        1400
      ),
      ks(
        '2. Chamber',
        '2. Chamber (Rapatkan Kepalan ke Dada)',
        'Tarik kepalan tangan kanan menempel ke dekat dada, angkat bahu siap berputar horizontal, sementara tangan kiri mengawal wajah lawan.',
        'kihonElbowChamber',
        1600,
        { pivotNote: 'Siap pivot belakang 90°', contactNote: 'Kepalan rapat di dada' }
      ),
      ks(
        '3. Impact & Pivot',
        '3. Eksekusi & Pivot (Siku Sejajar Lantai)',
        'Putar kaki belakang 90° dan pinggul penuh, ayunkan ujung siku kanan sejajar lantai menembus sisi samping helm/rahang lawan.',
        'kihonElbowImpact',
        1800,
        { pivotNote: 'Pivot kaki belakang 90°', contactNote: 'Siku kanan → Rahang/Helm' }
      ),
      ks(
        '4. Recoil',
        '4. Recoil (Tarik Balik & Guard)',
        'Tarik bahu kembali seketika menuju kuda-kuda rapat atau bersiap mengunci clinch untuk serangan lutut.',
        'kihonRecoilPunch',
        1400
      ),
    ],
  },
];

export function kihonToSequence(tech: KihonTechnique): ViewportSequence {
  return {
    id: `kihon-${tech.id}`,
    title: tech.name,
    subtitle: `${tech.group === 'kick' ? 'Kihon Tendangan' : 'Kihon Pukulan & Siku'} • Pivot ${tech.pivotAngle}`,
    discipline: 'kudo',
    viewportMode: 'tatami',
    isKihon: true,
    phaseLabels: KIHON_PHASE_LABELS,
    steps: tech.steps,
  };
}
