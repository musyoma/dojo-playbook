import type { CounterProblem, SequenceStep } from '../types/dojo';

const cs = (title: string, instruction: string, poseKey: string, durationMs = 1500): SequenceStep => ({
  title,
  instruction,
  poseKey,
  durationMs,
});

export const COUNTER_PROBLEMS: CounterProblem[] = [
  {
    id: 'cf-side-control',
    discipline: 'gi',
    problem: 'Terjebak di bawah Side Control',
    context: 'Lawan menekan dada berat di bahumu dan terus mengontrol crossface.',
    counters: [
      {
        title: 'Framing & Shrimp ke Half Guard',
        detail: 'Pakai struktur tulang lengan bawah di leher & pinggul, lalu geser bokong mundur.',
        steps: [
          cs('Pasang Frame', 'Rapatkan lengan bawah di leher dan pinggul lawan.', 'bjjFramingEscape'),
          cs('Hip Escape', 'Geser pinggul keluar menjauh dari lutut lawan.', 'drillShrimpHipOut'),
          cs('Pulih Half Guard', 'Selipkan lutut bawah sebagai perisai di antara paha.', 'bjjHalfGuard'),
        ],
      },
      {
        title: 'Bridge → Underhook Single Leg',
        detail: 'Angkat pinggul cepat untuk mencuri underhook lalu bangun ke wrestling.',
        steps: [
          cs('Frame Leher', 'Ciptakan celah awal dengan lengan bawah.', 'bjjFramingEscape'),
          cs('Upa Bridge', 'Ledakkan pinggul ke bahu agar berat lawan terangkat.', 'drillUpaBridge'),
          cs('Bangun Single Leg', 'Tangkap kaki dekat dan bangun ke posisi atas.', 'singleLeg'),
        ],
      },
      {
        title: 'Pulih ke Butterfly Guard',
        detail: 'Shrimp dua kali lebar untuk menyelipkan kedua kait kaki di dalam paha lawan.',
        steps: [
          cs('Shrimp Lebar', 'Dorong pinggul cukup jauh dari bahu lawan.', 'drillShrimpHipOut'),
          cs('Masukkan Hooks', 'Selipkan kedua tulang kering ke dalam paha.', 'bjjButterflyGuard'),
        ],
      },
    ],
  },
  {
    id: 'cf-low-kick-spam',
    discipline: 'kudo',
    problem: 'Lawan terus spam Low Kick',
    context: 'Paha depanmu terus dihajar tendangan rendah setelah jab pembuka.',
    counters: [
      {
        title: 'Check → Balas Low Kick & Cross',
        detail: 'Blok tulang kering serong 45° lalu langsung pantulkan balasan.',
        steps: [
          cs('Check 45°', 'Angkat lutut serong menghadapi lintasan tendangan.', 'checkKick'),
          cs('Balas Low Kick', 'Turunkan kaki langsung tebas paha tumpu lawan.', 'lowKick'),
          cs('Cross Lurus', 'Hukum wajah helm SuperSafe sebelum ia pulih.', 'cross'),
        ],
      },
      {
        title: 'Step-in Cross Intercept',
        detail: 'Masuk tepat saat pinggul lawan baru mulai berputar untuk memukul wajah.',
        steps: [
          cs('Maju Potong Jarak', 'Serap tendangan di paha atas atau pangkal.', 'stance'),
          cs('Cross Tembus', 'Lempar straight kanan lurus tepat ke visor lawan.', 'cross'),
        ],
      },
      {
        title: 'Catch / Sweep Kaki Tumpu',
        detail: 'Jika tendangan agak tinggi, tangkap dan sapu kaki berdirinya.',
        steps: [
          cs('Tangkap Kaki', 'Kempit kaki lawan rapat di rusuk.', 'catchKick'),
          cs('De Ashi Barai', 'Sapu tumit tumpu lawan ke lantai.', 'deAshiBarai'),
        ],
      },
    ],
  },
  {
    id: 'cf-closed-guard-open',
    discipline: 'gi',
    problem: 'Susah buka Closed Guard lawan',
    context: 'Lawan mengunci pinggang sangat rapat dan terus menarik kerahmu turun.',
    counters: [
      {
        title: 'Postur Tegak → Knee Cut Pass',
        detail: 'Kunci kedua lapel di dada, dorong lutut di tulang ekor, lalu iris melewati paha.',
        steps: [
          cs('Postur Tegak', 'Tulang belakang lurus, tangan tekan pinggul.', 'bjjClosedGuardTop'),
          cs('Knee Cut Pass', 'Buka kaitan kaki dan langsung iris lutut.', 'bjjKneeCutPass'),
          cs('Pin Side Control', 'Kunci bahu lawan dengan crossface rapat.', 'bjjSideControl'),
        ],
      },
      {
        title: 'Berdiri → Toreando Pass',
        detail: 'Berdiri seimbang mengontrol lengan, patahkan kaitan kaki, lalu buang ke samping.',
        steps: [
          cs('Postur & Base', 'Jaga siku tetap rapat melindungi leher.', 'bjjClosedGuardTop'),
          cs('Toreando Pass', 'Kontrol kedua kaki dan ayunkan ke samping.', 'bjjToreandoPass'),
        ],
      },
      {
        title: 'Stack → Over-Under Pass',
        detail: 'Masukkan satu lengan di bawah paha lawan untuk menekan berat pinggulnya.',
        steps: [
          cs('Over-Under Entry', 'Paku satu kaki dan peluk bawah kaki satunya.', 'bjjOverUnderPass'),
          cs('Side Control', 'Jalan memutar melampaui pinggul lawan.', 'bjjSideControl'),
        ],
      },
    ],
  },
  {
    id: 'cf-guillotine-double',
    discipline: 'nogi',
    problem: 'Kena Guillotine saat masuk Double Leg',
    context: 'Kepala terlalu menunduk saat menembak takedown sehingga leher dikunci lawan.',
    counters: [
      {
        title: 'Sit-out & Keluar Sudut',
        detail: 'Jangan panik menarik ke belakang—segera ayunkan pinggul keluar ke samping.',
        steps: [
          cs('Lindungi Dagu', 'Siku tetap rapat sebelum memutar badan.', 'frontHeadlock'),
          cs('Sit-out Switch', 'Tumpukan tangan dan duduk keluar menyamping.', 'sitOut'),
          cs('Side Control', 'Berputar melompati sisi berlawanan (Von Flue safe).', 'bjjSideControl'),
        ],
      },
      {
        title: 'Hand-Fight & Cross-Body Pass',
        detail: 'Tarik tangan cekik lawan turun sambil melangkah ke sisi jauh tubuhnya.',
        steps: [
          cs('Pegang Pergelangan', 'Lepaskan tekanan siku lawan dari leher.', 'bjjStanding'),
          cs('Tembus Side Control', 'Lompati pinggul ke sisi bebas untuk mematikan leverage.', 'bjjSideControl'),
        ],
      },
      {
        title: 'Sprawl Balik & Reset',
        detail: 'Jika cekikan belum dalam, segera tarik kepala tinggi dengan punggung lurus.',
        steps: [
          cs('Tegakkan Kepala', 'Dorong dagu menjauh ke atas.', 'doubleLeg'),
          cs('Reset Berdiri', 'Lepaskan grip dan kembali ke kuda-kuda aman.', 'bjjStanding'),
        ],
      },
    ],
  },
  {
    id: 'cf-mount-stuck',
    discipline: 'gi',
    problem: 'Terjepit di bawah Full Mount',
    context: 'Lawan duduk stabil di atas dadamu dan mulai mengangkat kerah atau lengan.',
    counters: [
      {
        title: 'Trap & Roll Escape (Upa)',
        detail: 'Saat lawan mencekik atau terlalu dekat, jepit lengan + kaki sisi sama lalu guling.',
        steps: [
          cs('Trap Lengan & Kaki', 'Kunci siku dan tumit sisi yang sama.', 'bjjUpaEscape'),
          cs('Mendarat Guard Top', 'Putar bahu hingga duduk di atas Closed Guard.', 'bjjClosedGuardTop'),
        ],
      },
      {
        title: 'Elbow-Knee Escape (Shrimp)',
        detail: 'Efektif melawan lawan yang menjaga base tangan lebar di atas mount.',
        steps: [
          cs('Frame & Miring', 'Siku rapat di rusuk (T-Rex arms), badan miring.', 'bjjElbowKneeEscape'),
          cs('Pulih Half Guard', 'Selipkan lutut bawah ke dalam paha lawan.', 'bjjHalfGuard'),
        ],
      },
      {
        title: 'Backdoor ke Leg Entanglement (No-Gi)',
        detail: 'Buka ruang pinggul dan masukkan lutut ke bawah ketiak/paha untuk sweep.',
        steps: [
          cs('Angkat Pinggul', 'Pancing tangan lawan menumpu matras.', 'drillUpaBridge'),
          cs('Ashi Garami', 'Selipkan kaki masuk mengontrol tungkai lawan.', 'bjjAnkleLock'),
        ],
      },
    ],
  },
  {
    id: 'cf-high-guard-kudo',
    discipline: 'kudo',
    problem: 'Lawan menutup rapat High Guard di Kudo',
    context: 'Kedua tangan lawan menempel erat di samping helm SuperSafe menahan semua jab/cross.',
    counters: [
      {
        title: 'Body Hook → Uppercut',
        detail: 'Serang liver untuk memaksa siku turun lalu belah garis tengah bawah dagu.',
        steps: [
          cs('Body Hook', 'Turunkan bahu dan hantam area hati lawan.', 'bodyHook'),
          cs('Uppercut', 'Naikkan pukulan vertikal di bawah visor.', 'uppercut'),
        ],
      },
      {
        title: 'Double Collar → Zutsuki (Headbutt)',
        detail: 'Masuk clinch, kunci kedua kerah dogi, dan pecah posturnya dengan tandukan legal.',
        steps: [
          cs('Double Collar', 'Raih kedua kerah atas dogi kuat-kuat.', 'doubleCollar'),
          cs('Zutsuki', 'Dorong dahi helm maju saat menarik bahu masuk.', 'headbutt'),
          cs('Clinch Knee', 'Susul lutut keras ke ulu hati.', 'clinchKnee'),
        ],
      },
      {
        title: 'Lead Hook → Osoto Gari',
        detail: 'Gunakan pukulan samping untuk menutupi masuknya bantingan Judo.',
        steps: [
          cs('Lead Hook', 'Alihkan fokus tangan lawan ke pelipis.', 'leadHook'),
          cs('Osoto Gari', 'Sapu kaki belakang lawan menuju ground 30 detik.', 'osotoGari'),
        ],
      },
    ],
  },
  {
    id: 'cf-jab-pressure',
    discipline: 'kudo',
    problem: 'Kesulitan masuk menghadapi Jab panjang',
    context: 'Lawan menjaga jarak jauh terus-menerus menggunakan jab cepat.',
    counters: [
      {
        title: 'Parry → Step-in Cross & Hook',
        detail: 'Tepis kecil tangan depannya lalu potong jarak seketika.',
        steps: [
          cs('Parry Jab', 'Geser pergelangan tangan lawan keluar jalur.', 'parry'),
          cs('Step-in Cross', 'Masuk serempak dengan straight kanan.', 'cross'),
          cs('Lead Hook', 'Tutup samping helm lawan.', 'leadHook'),
        ],
      },
      {
        title: 'Slip Luar → Overhand Kanan',
        detail: 'Keluar dari garis tengah sambil melengkungkan overhand melewati bahu lawan.',
        steps: [
          cs('Slip Luar', 'Turunkan kepala di luar jalur jab.', 'slip'),
          cs('Overhand', 'Ayun melengkung tinggi ke sisi visor.', 'overhand'),
        ],
      },
      {
        title: 'Inside Low Kick Counter',
        detail: 'Potong kaki depan lawan tepat saat ia menumpu berat untuk melempar jab.',
        steps: [
          cs('Inside Low Kick', 'Tebas paha dalam kaki depan lawan.', 'insideLowKick'),
          cs('Switch / Cross', 'Ikuti dengan serangan balik lurus.', 'cross'),
        ],
      },
    ],
  },
  {
    id: 'cf-back-control-defense',
    discipline: 'nogi',
    problem: 'Punggung diambil lawan (Back Control)',
    context: 'Lawan mengunci seatbelt grip dan mulai mencari leher untuk RNC.',
    counters: [
      {
        title: 'Lindungi Leher → Turun ke Sisi Underhook',
        detail: 'Prioritas utama: dua tangan mengontrol lengan cekik, lalu bahu menempel matras.',
        steps: [
          cs('Kontrol Lengan Cekik', 'Tempelkan dagu rapat & pegang pergelangan tangan atas.', 'bjjBackControl'),
          cs('Geser Bahu ke Matras', 'Lepaskan kait kaki bawah dan putar menghadap lawan.', 'bjjElbowKneeEscape'),
          cs('Pulih Half Guard', 'Raih posisi aman untuk membangun serangan balik.', 'bjjHalfGuard'),
        ],
      },
      {
        title: 'Clear Hook Bawah → Side Control',
        detail: 'Gunakan siku membuka kait kaki bawah lalu dorong pinggul menyamping.',
        steps: [
          cs('Buka Hook', 'Jangan silangkan tangan, fokus lepas tumit lawan.', 'bjjBackControl'),
          cs('Putar Menghadap', 'Masuk ke guard lawan atau langsung kontrol atas.', 'bjjClosedGuardTop'),
        ],
      },
      {
        title: 'Granby Roll Scramble',
        detail: 'Jika kait kaki masih longgar, gulingkan bahu memutar keluar sudut.',
        steps: [
          cs('Granby Prep', 'Tundukkan dagu dan rapatkan bahu.', 'drillGranbyPrep'),
          cs('Granby Roll', 'Guling melintasi tulang belikat untuk reset guard.', 'drillGranbyRoll'),
        ],
      },
    ],
  },
  {
    id: 'cf-clinch-knees',
    discipline: 'kudo',
    problem: 'Terjebak di Thai Clinch & dihujani Lutut',
    context: 'Lawan menarik kepalamu turun dengan dua tangan di tengkuk.',
    counters: [
      {
        title: 'Biceps Frame & Push Off → Teep',
        detail: 'Jaga postur punggung lurus, tahan biseps lawan, dorong bahu lalu tendang depan.',
        steps: [
          cs('Kunci Postur', 'Jaga pinggul dekat agar lutut tidak mudah mengayun.', 'clinch'),
          cs('Push Off', 'Dorong dada/bahu menciptakan jarak aman.', 'stance'),
          cs('Teep Penutup', 'Hentikan lawan yang ingin menyerbu balik.', 'frontKick'),
        ],
      },
      {
        title: 'Underhook → O Goshi',
        detail: 'Selipkan lengan di ketiak lawan untuk membalik clinch menjadi bantingan.',
        steps: [
          cs('Ambil Underhook', 'Kunci punggung/sabuk lawan.', 'clinch'),
          cs('O Goshi', 'Putar pinggul rendah dan banting bersih.', 'oGoshi'),
        ],
      },
      {
        title: 'Body Lock → Tani Otoshi',
        detail: 'Jatuhkan badan menyamping memotong tumit lawan dari posisi rapat.',
        steps: [
          cs('Body Lock', 'Rapatkan dada ke sisi tubuh lawan.', 'clinch'),
          cs('Tani Otoshi', 'Sapu tumit lawan jatuh menyamping aman.', 'taniOtoshi'),
        ],
      },
    ],
  },
  {
    id: 'cf-butterfly-pass',
    discipline: 'nogi',
    problem: 'Lawan terlalu lincah dengan Butterfly Guard',
    context: 'Setiap kali kamu maju, lawan mengangkatmu dengan kait kaki ke sweep/leg lock.',
    counters: [
      {
        title: 'Body Lock Pass',
        detail: 'Kunci pinggang di bawah lutut dengan gable grip rapat untuk mematikan elevasi.',
        steps: [
          cs('Masuk Body Lock', 'Kepala rapat di dada lawan, siku ketat.', 'bjjBodyLockPass'),
          cs('Luncurkan Lutut', 'Tembus pinggul menuju Side Control.', 'bjjSideControl'),
        ],
      },
      {
        title: 'Control Ankle → Toreando',
        detail: 'Mundurkan pinggul dan arahkan kedua kaki lawan menjauh ke samping.',
        steps: [
          cs('Pin Pergelangan', 'Tahan kedua kaki lawan agar tidak bisa mengait.', 'bjjToreandoPass'),
          cs('Side Control', 'Jatuhkan dada mengunci rusuk lawan.', 'bjjSideControl'),
        ],
      },
      {
        title: 'Flattening Head & Knee Cut',
        detail: 'Dorong punggung lawan rata ke lantai lalu iris lutut menembus tengah.',
        steps: [
          cs('Crossface Rata', 'Hilangkan postur duduk lawan.', 'bjjKneeCutPass'),
          cs('Mount Transition', 'Lanjut naik stabil ke Mount.', 'bjjMount'),
        ],
      },
    ],
  },
  {
    id: 'cf-knee-shield',
    discipline: 'gi',
    problem: 'Mentok menembus Knee Shield Half Guard',
    context: 'Lawan menahan dadamu dengan lutut melintang di posisi Half Guard.',
    counters: [
      {
        title: 'Weave / Smash Pass ke Side',
        detail: 'Selipkan tangan mengikat kedua kaki bersama lalu jatuhkan pinggul.',
        steps: [
          cs('Backstep / Smash', 'Tekan lutut perisai datar ke matras.', 'bjjOverUnderPass'),
          cs('Pin Side Control', 'Kunci kepala jauh dengan crossface.', 'bjjSideControl'),
        ],
      },
      {
        title: 'Knee Cut Diagonal',
        detail: 'Tarik kerah jauh dan rebut underhook sebelum lutut meluncur lewat.',
        steps: [
          cs('Knee Cut', 'Iris tulang kering diagonal melewati paha.', 'bjjKneeCutPass'),
          cs('Knee on Belly', 'Naikkan tekanan tulang kering di perut.', 'bjjKneeOnBelly'),
        ],
      },
      {
        title: 'Kimura Trap dari Atas',
        detail: 'Jika tangan lawan menjulur menahan, langsung kunci figure-four.',
        steps: [
          cs('Kimura Grip', 'Paku pergelangan tangan lawan dan kunci siku.', 'bjjKimura'),
          cs('Back Control', 'Putar menuju punggung lawan.', 'bjjBackControl'),
        ],
      },
    ],
  },
  {
    id: 'cf-triangle-escape',
    discipline: 'gi',
    problem: 'Leher terjepit di Triangle Choke',
    context: 'Lawan menarik kepalamu turun dengan satu lengan terjebak di dalam segitiga kaki.',
    counters: [
      {
        title: 'Postur Tegak & Siku Dalam',
        detail: 'Jangan tarik lengan mundur—segera tegakkan tulang belakang dan pandang ke atas.',
        steps: [
          cs('Postur Tinggi', 'Angkat kepala keluar dari sudut tarikan lawan.', 'bjjTriangle'),
          cs('Tahan Pinggul & Buka', 'Gunakan frame untuk membuka silangan kaki.', 'bjjClosedGuardTop'),
        ],
      },
      {
        title: 'Stack & Over-Under Pass',
        detail: 'Lipat lutut lawan ke wajahnya agar tekanan arteri langsung menghilang.',
        steps: [
          cs('Tekan Pinggul', 'Paksa bahu lawan menyatu ke matras.', 'bjjOverUnderPass'),
          cs('Side Control', 'Geser kaki memutar keluar segitiga.', 'bjjSideControl'),
        ],
      },
      {
        title: 'Sembunyikan Tangan & Frame Pinggang',
        detail: 'Dorong panggul lawan turun untuk mengurangi sudut 90° cekikan.',
        steps: [
          cs('Tutup Ruang', 'Jaga kedua lutut menopang rapat.', 'bjjClosedGuardTop'),
          cs('Toreando Release', 'Lepas kaitan lalu berputar ke sisi aman.', 'bjjToreandoPass'),
        ],
      },
    ],
  },
  {
    id: 'cf-sprawl-counter',
    discipline: 'nogi',
    problem: 'Double Leg sering dihentikan Sprawl',
    context: 'Lawan selalu berhasil melempar kaki ke belakang menekan bahumu.',
    counters: [
      {
        title: 'Sit-out Re-attack',
        detail: 'Manfaatkan dorongan lawan untuk meluncur duduk keluar ke samping.',
        steps: [
          cs('Sprawl Tekan', 'Tahan kepala tetap tegak dan siku rapat.', 'sprawl'),
          cs('Sit-out Switch', 'Ayunkan pinggul keluar menuju sudut punggung.', 'sitOut'),
        ],
      },
      {
        title: 'Ganti ke Single Leg',
        detail: 'Tarik salah satu lutut lawan masuk dan putar bahunya ke lantai.',
        steps: [
          cs('Kunci Satu Kaki', 'Jangan memaksa dua kaki jika beban lawan jauh.', 'singleLeg'),
          cs('Running the Pipe', 'Putar bahu lawan menyamping.', 'deAshiBarai'),
        ],
      },
      {
        title: 'Setup dengan Snapdown',
        detail: 'Pancing tangan lawan ke lantai terlebih dulu sebelum menembak.',
        steps: [
          cs('Snapdown', 'Hentak kepala lawan turun.', 'snapdown'),
          cs('Front Headlock', 'Ambil kontrol punggung atau Guillotine.', 'frontHeadlock'),
        ],
      },
    ],
  },
  {
    id: 'cf-dlr-pass',
    discipline: 'gi',
    problem: 'Lawan mengunci De La Riva Guard',
    context: 'Kaki depanmu terikat dari luar sehingga sulit melangkah melewati guard.',
    counters: [
      {
        title: 'Lepas Grip Lengan → Knee Cut',
        detail: 'Putuskan genggaman pergelangan kaki lalu arahkan lutut memotong ke dalam.',
        steps: [
          cs('Lepas Kait DLR', 'Putar lutut sedikit keluar sambil melepas grip kerah.', 'bjjDeLaRiva'),
          cs('Knee Cut', 'Masuk diagonal menekan paha lawan.', 'bjjKneeCutPass'),
        ],
      },
      {
        title: 'Toreando Sudut Jauh',
        detail: 'Buang kaki bebas lawan menjauh dari pinggulmu.',
        steps: [
          cs('Pin Kaki', 'Ambil kontrol kedua celana/pergelangan.', 'bjjToreandoPass'),
          cs('Side Control', 'Kunci rusuk cepat sebelum kait DLR kembali.', 'bjjSideControl'),
        ],
      },
      {
        title: 'Backstep ke Leg Control (No-Gi)',
        detail: 'Langkah balik di atas kaki luar lawan untuk mengunci posisi netral.',
        steps: [
          cs('Backstep', 'Tukar posisi pinggul melewati kaki lawan.', 'bjjKneeCutPass'),
          cs('Ankle Lock Counter', 'Kunci pergelangan kaki yang mengait.', 'bjjAnkleLock'),
        ],
      },
    ],
  },
  {
    id: 'cf-leglock-nogi',
    discipline: 'nogi',
    problem: 'Lawan mengejar Heel Hook / Leg Lock',
    context: 'Kaki bawahmu terjerat Ashi Garami dalam sesi No-Gi.',
    counters: [
      {
        title: 'Hide the Heel & Clear Knee Line',
        detail: 'Tunjuk jari kaki ke bawah menyembunyikan tumit lalu tarik lutut keluar garis jepitan.',
        steps: [
          cs('Sembunyikan Tumit', 'Putar telapak kaki menjauh dari lengan bawah lawan.', 'bjjAnkleLock'),
          cs('Putar Bebas', 'Keluarkan garis lutut dan segera bangun berdiri.', 'bjjStanding'),
        ],
      },
      {
        title: 'Hand-Fight & Control Foot',
        detail: 'Lepaskan grip tumit lawan memakai dua tangan sebelum memutar pinggul.',
        steps: [
          cs('Tahan Tangan Lawan', 'Hentikan rotasi pergelangan secepat mungkin.', 'bjjHeelHook'),
          cs('Stand Up Pass', 'Bangun berat menekan kaki luar ke matras.', 'bjjToreandoPass'),
        ],
      },
      {
        title: 'Counter Toe/Back Take (Lanjutan)',
        detail: 'Saat lawan terlalu fokus pada satu kaki, curi punggungnya.',
        steps: [
          cs('Patahkan Kontrol Lutut', 'Gunakan dorongan kaki bebas melepas panggul.', 'drillShrimpHipOut'),
          cs('Back Take', 'Masuk cepat ke belakang bahu lawan.', 'bjjBackControl'),
        ],
      },
    ],
  },
  {
    id: 'cf-kudo-ground-30',
    discipline: 'kudo',
    problem: 'Kehabisan ide di 30 detik Ground Kudo',
    context: 'Berhasil takedown tetapi ragu harus mengejar Kime atau Submission.',
    counters: [
      {
        title: 'Side Control → Kime → Armbar',
        detail: 'Kunci poin Kime cepat untuk wasit lalu eksekusi Armbar tegas.',
        steps: [
          cs('Side Control', 'Stabilkan pinggul dan bahu lawan.', 'bjjSideControl'),
          cs('Kime Bersih', 'Tunjukkan pukulan kontrol tajam ke visor.', 'kimeStrike'),
          cs('Armbar Finish', 'Putar kaki melewati wajah dan kunci siku.', 'bjjArmbar'),
        ],
      },
      {
        title: 'Knee on Belly → Kime → Kimura',
        detail: 'Tekan napas lawan dan sambar tangan yang mencoba mendorong lutut.',
        steps: [
          cs('Knee on Belly', 'Tulang kering melintang kuat di perut.', 'bjjKneeOnBelly'),
          cs('Kime', 'Lepaskan simulasi pukulan tegas.', 'kimeStrike'),
          cs('Kimura', 'Kunci figure-four ke punggung.', 'bjjKimura'),
        ],
      },
      {
        title: 'Mount → Kime → Back RNC',
        detail: 'Pancing lawan berbalik memunggung dengan tekanan pukulan atas.',
        steps: [
          cs('Mount Stabil', 'Jepit lutut erat di dada lawan.', 'bjjMount'),
          cs('Kime Atas', 'Tunjukkan kontrol pukulan atas.', 'kimeStrike'),
          cs('Back RNC', 'Masukkan hooks dan selesaikan cekikan.', 'bjjRNC'),
        ],
      },
    ],
  },
];
