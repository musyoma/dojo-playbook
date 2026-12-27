import type { ComparisonRow, HistoryEvent } from '../types/dojo';

export const HISTORY_EVENTS: HistoryEvent[] = [
  {
    id: 'hist-1914',
    year: '1914',
    title: 'Mitsuyo Maeda Tiba di Brasil',
    discipline: 'gi',
    location: 'Belém, Brasil',
    figure: 'Mitsuyo Maeda (Count Koma)',
    description:
      'Master Judo Kodokan asal Jepang, Mitsuyo Maeda, berimigrasi ke Brasil dan mengajarkan seni ne-waza (pertarungan lantai) serta prinsip tuas (leverage) kepada Gastão dan Carlos Gracie.',
    significance: 'Cikal bakal langsung lahirnya Brazilian Jiu-Jitsu (BJJ).',
    poseKey: 'osotoGari',
  },
  {
    id: 'hist-1920s',
    year: '1920-an',
    title: 'Lahirnya Luta Livre Esportiva',
    discipline: 'nogi',
    location: 'Rio de Janeiro, Brasil',
    figure: 'Euclydes "Tatu" Hatem',
    description:
      'Euclydes "Tatu" Hatem mengembangkan Luta Livre dari akar Catch Wrestling Eropa tanpa menggunakan seragam dogi. Seni ini terkenal dengan penekanan takedown agresif, guillotine, dan kuncian kaki (leg locks).',
    significance: 'Pondasi utama seni submission grappling No-Gi modern.',
    poseKey: 'bjjHeelHook',
  },
  {
    id: 'hist-1930s',
    year: '1930–1950',
    title: 'Evolusi Gracie Jiu-Jitsu',
    discipline: 'gi',
    location: 'Rio de Janeiro, Brasil',
    figure: 'Carlos & Helio Gracie',
    description:
      'Helio Gracie yang bertubuh kecil menyempurnakan penggunaan sudut, timing, dan Closed Guard sehingga petarung kecil dapat menetralisir bahkan menaklukkan lawan yang jauh lebih besar dan kuat.',
    significance: 'Membentuk sistem Guard modern dan filosofi "efisiensi energi".',
    poseKey: 'bjjClosedGuardBottom',
  },
  {
    id: 'hist-1981',
    year: '1981',
    title: 'Azuma Takashi Mendirikan Daido Juku (Kudo)',
    discipline: 'kudo',
    location: 'Sendai, Jepang',
    figure: 'Jukucho Azuma Takashi',
    description:
      'Mantan juara Kyokushin Karate dan praktisi Judo, Azuma Takashi, menciptakan Daido Juku—yang kemudian dikenal sebagai Kudo. Menggunakan helm SuperSafe transparan, Kudo menggabungkan pukulan ke wajah, siku, lutut, headbutt, bantingan Judo, dan kuncian lantai.',
    significance: 'Seni bela diri hibrida "real fighting" berbasis Budo modern.',
    poseKey: 'headbutt',
  },
  {
    id: 'hist-1980s-riv',
    year: '1980–1991',
    title: 'Rivalitas Klasik BJJ vs Luta Livre',
    discipline: 'nogi',
    location: 'Brasil',
    figure: 'Gracie Team vs Marco Ruas, Hugo Duarte, dkk.',
    description:
      'Pertarungan antar-gaya yang panas di Brasil antara praktisi Gi (BJJ) dan No-Gi (Luta Livre) memicu evolusi pesat pada kedua belah pihak: BJJ memperkuat teknik takedown & striking defense, sementara Luta Livre mengasah guard retention.',
    significance: 'Mendorong lahirnya Mixed Martial Arts (MMA) modern.',
    poseKey: 'bjjGuillotine',
  },
  {
    id: 'hist-1993',
    year: '1993',
    title: 'Royce Gracie Mengguncang UFC 1',
    discipline: 'gi',
    location: 'Denver, AS',
    figure: 'Royce Gracie',
    description:
      'Mengenakan dogi putih sederhana, Royce Gracie mengalahkan lawan-lawan yang jauh lebih besar menggunakan Closed Guard, Mount, dan submission tanpa pukulan mematikan, membuktikan efektivitas pertarungan lantai di hadapan dunia.',
    significance: 'Titik balik popularitas global Brazilian Jiu-Jitsu.',
    poseKey: 'bjjRNC',
  },
  {
    id: 'hist-1998',
    year: '1998',
    title: 'Berdirinya ADCC Submission Fighting',
    discipline: 'nogi',
    location: 'Abu Dhabi, UEA',
    figure: 'Sheikh Tahnoon Bin Zayed',
    description:
      'Turnamen grappling No-Gi paling bergengsi di dunia dimulai, mempertemukan pegulat, praktisi Luta Livre, Judo, dan BJJ di bawah satu aturan terbuka di mana leg locks dan scramble sangat dihargai.',
    significance: 'Lahirnya standar global BJJ No-Gi modern.',
    poseKey: 'bjjBodyLockPass',
  },
  {
    id: 'hist-modern',
    year: '2000–Kini',
    title: 'Era Modern Kudo & BJJ No-Gi',
    discipline: 'kudo',
    location: 'Global',
    figure: 'Komunitas Kudo & Grappler Dunia',
    description:
      'Kudo tersebar di lebih dari 60 negara dengan format helm SuperSafe generasi baru yang ringan. Sementara itu, BJJ No-Gi menyatukan sistem leg entanglement, body lock passing, dan guillotine dengan presisi ilmiah.',
    significance: 'Sinergi sempurna striking, clinch Judo, dan grappling modern.',
    poseKey: 'highKick',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    aspect: 'Seragam & Perlindungan',
    kudo: 'Dogi (Kudogi), hand wrap tipis & helm SuperSafe transparan',
    bjjGi: 'Dogi tebal (Gi) + sabuk tanpa helm',
    lutaLivre: 'Rashguard & celana pendek (No-Gi)',
  },
  {
    aspect: 'Akar Seni Bela Diri',
    kudo: 'Kyokushin Karate + Judo + Kickboxing/Tinju',
    bjjGi: 'Kodokan Judo (Mitsuyo Maeda) + Gracie Jiu-Jitsu',
    lutaLivre: 'Catch Wrestling Brasil + Submission Grappling',
  },
  {
    aspect: 'Striking',
    kudo: 'Penuh: Pukulan wajah, siku, lutut, tendangan & headbutt (Zutsuki)',
    bjjGi: 'Tidak ada (fokus kontrol & kuncian)',
    lutaLivre: 'Tidak ada di format sportive (ada di Vale Tudo)',
  },
  {
    aspect: 'Takedown & Clinch',
    kudo: 'Bantingan Judo + Double/Single Leg + Clinch Lutut',
    bjjGi: 'Collar drag, bantingan Gi, dan guard pull legal',
    lutaLivre: 'Snapdown, wrestling cepat, arm drag & scramble',
  },
  {
    aspect: 'Waktu Ground Fighting',
    kudo: 'Terbatas 30 detik (maks. 2× per ronde) + poin Kime',
    bjjGi: 'Tak terbatas sampai waktu habis atau tap',
    lutaLivre: 'Tak terbatas (dominasi posisi & submission)',
  },
  {
    aspect: 'Kuncian Kaki (Leg Locks)',
    kudo: 'Straight Ankle / Knee bar sesuai regulasi sabuk & divisi',
    bjjGi: 'Terbatas (Heel Hook ilegal di aturan Gi standar)',
    lutaLivre: 'Sangat bebas & ikonik (termasuk Heel Hook)',
  },
  {
    aspect: 'Filosofi Utama',
    kudo: 'Budo realistis & keselamatan tinggi melalui helm SuperSafe',
    bjjGi: 'Leverage, sudut, kesabaran & kontrol gesekan kain',
    lutaLivre: 'Agresivitas, kecepatan scramble & kontrol tanpa gesekan',
  },
];
