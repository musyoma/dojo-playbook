import type { SimulationScenario, SequenceStep } from '../types/dojo';

const cs = (title: string, instruction: string, poseKey: string, durationMs = 1500): SequenceStep => ({
  title,
  instruction,
  poseKey,
  durationMs,
});

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  // ======================== KUDO (6 Skenario) ========================
  {
    id: 'sim-kudo-1',
    discipline: 'kudo',
    difficulty: 'Pemula',
    title: 'Low Kick Beruntun dari Lawan',
    situation:
      'Lawan di Kudo berulang kali melempar jab lalu mengincar paha luar depanmu dengan Rear Low Kick keras. Kakimu mulai terasa berat.',
    initialPoseKey: 'lowKick',
    options: [
      { id: 'a', label: 'Menangkap tendangan rendah dengan kedua tangan sambil menunduk', isCorrect: false },
      { id: 'b', label: 'Check dengan tulang kering serong 45°, lalu balas Low Kick–Cross cepat', isCorrect: true },
      { id: 'c', label: 'Melompat mundur jauh tanpa mengangkat guard', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Menunduk menangkap low kick membuka wajah helm SuperSafe langsung ke tendangan tinggi atau pukulan. Check tulang kering menyalurkan impact balik ke tulang kering lawan sekaligus menjaga kaki siap memantul membalas dengan Low Kick dan Cross.',
    counterSteps: [
      cs('Check Tulang Kering', 'Angkat lutut serong 45° menghadap arah tendangan lawan.', 'checkKick'),
      cs('Balas Low Kick', 'Turunkan kaki dan langsung pantulkan low kick ke paha tumpu lawan.', 'lowKick'),
      cs('Tutup dengan Cross', 'Kirim straight kanan tajam ke kaca visor lawan.', 'cross'),
    ],
  },
  {
    id: 'sim-kudo-2',
    discipline: 'kudo',
    difficulty: 'Menengah',
    title: 'Lawan Menutup Rapat di Depan Helm (High Guard)',
    situation:
      'Di jarak sangat pendek, lawan menempelkan kedua tangan erat di sisi helm SuperSafe sehingga pukulan lurusmu selalu terblok.',
    initialPoseKey: 'blockHook',
    options: [
      { id: 'a', label: 'Terus memukul kaca depan sekuat tenaga', isCorrect: false },
      { id: 'b', label: 'Body Hook ke liver, lalu tarik Double Collar untuk Zutsuki / Uppercut', isCorrect: true },
      { id: 'c', label: 'Berdiri diam menunggu wasit memisahkan', isCorrect: false },
    ],
    biomechanicsExplanation:
      'High guard menutup atas tetapi membiarkan rusuk bawah dan garis tengah terbuka terhadap siku/headbutt. Serangan ke liver menurunkan siku lawan seketika, membuka ruang uppercut dan bantingan.',
    counterSteps: [
      cs('Body Hook', 'Turunkan level dan hantam area hati memaksa siku lawan turun.', 'bodyHook'),
      cs('Double Collar & Zutsuki', 'Raih kedua kerah dogi lalu dorong dahi helm masuk.', 'headbutt'),
      cs('Uppercut Penutup', 'Angkat pukulan di bawah dagu visor yang sudah terbuka.', 'uppercut'),
    ],
  },
  {
    id: 'sim-kudo-3',
    discipline: 'kudo',
    difficulty: 'Pemula',
    title: 'Lawan Melempar Takedown dengan Kepala Rendah',
    situation:
      'Saat masuk ke jarak tengah, lawan menembak Double Leg dengan kepala menunduk lurus ke perutmu.',
    initialPoseKey: 'doubleLeg',
    options: [
      { id: 'a', label: 'Melakukan Sprawl cepat → Front Headlock → Guillotine', isCorrect: true },
      { id: 'b', label: 'Melempar tendangan High Kick ke arah dada', isCorrect: false },
      { id: 'c', label: 'Duduk lurus ke belakang menerima bantingan', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Sprawl menjauhkan titik pusat pinggulmu dari jangkauan lengan lawan sekaligus membebani leher/bahu lawan ke lantai. Dari posisi kepala rendah, ruang untuk Front Headlock dan Guillotine terbuka sempurna.',
    counterSteps: [
      cs('Sprawl Berat', 'Lempar kedua kaki jauh ke belakang dan tekan bahu lawan turun.', 'sprawl'),
      cs('Front Headlock', 'Lingkarkan lengan di bawah leher dengan grip rapat.', 'frontHeadlock'),
      cs('Guillotine Finish', 'Kunci leher dan lipat badan menekan ke atas.', 'bjjGuillotine'),
    ],
  },
  {
    id: 'sim-kudo-4',
    discipline: 'kudo',
    difficulty: 'Lanjutan',
    title: 'Counter Jab Lawan yang Agresif',
    situation:
      'Lawan terus mendikte ritme dengan jab lurus panjang untuk menghalangi jalan masukmu ke clinch Judo.',
    initialPoseKey: 'jab',
    options: [
      { id: 'a', label: 'Maju lurus membuka tangan lebar', isCorrect: false },
      { id: 'b', label: 'Parry jab keluar → Step-in Cross → Collar Tie Osoto Gari', isCorrect: true },
      { id: 'c', label: 'Hanya menghindar mundur ke pinggir tatami', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Tepisan ringan (parry) menggeser garis serang lawan tanpa menguras tenaga dan langsung memicu celah bagi Cross serta genggaman kerah tinggi menuju Osoto Gari.',
    counterSteps: [
      cs('Parry Jab', 'Tepis pergelangan lawan keluar jalur.', 'parry'),
      cs('Step-in Cross', 'Balas cepat melewati bahu depan lawan.', 'cross'),
      cs('Osoto Gari', 'Tarik kerah dogi dan sapu kaki belakangnya.', 'osotoGari'),
    ],
  },
  {
    id: 'sim-kudo-5',
    discipline: 'kudo',
    difficulty: 'Menengah',
    title: 'Waktu Ground 30 Detik Tinggal 15 Detik',
    situation:
      'Kamu berhasil melempar lawan dan kini berada di posisi Side Control yang solid. Wasit mulai menghitung detik ground fighting.',
    initialPoseKey: 'bjjSideControl',
    options: [
      { id: 'a', label: 'Diam menahan posisi tanpa berbuat apa-apa sampai berdiri', isCorrect: false },
      { id: 'b', label: 'Angkat ke Knee on Belly, tunjukkan Kime bersih, lalu transisi Kimura', isCorrect: true },
      { id: 'c', label: 'Mundur berdiri meninggalkan lawan begitu saja', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Dalam Kudo, waktu lantai sangat singkat (30 detik). Posisi Knee on Belly memudahkan wasit melihat kontrol & simulasi pukulan Kime secara jelas sembari memancing lengan lawan mendorong lutut untuk Kimura.',
    counterSteps: [
      cs('Knee on Belly', 'Tekan perut dengan tulang kering dan base kaki luar lebar.', 'bjjKneeOnBelly'),
      cs('Kime Bersih', 'Lepaskan simulasi pukulan tajam tepat sasaran.', 'kimeStrike'),
      cs('Kimura Lock', 'Sambar pergelangan tangan yang mendorong lututmu.', 'bjjKimura'),
    ],
  },
  {
    id: 'sim-kudo-6',
    discipline: 'kudo',
    difficulty: 'Lanjutan',
    title: 'High Kick Menuju Sisi Pelipis',
    situation:
      'Setelah memancing dengan dua low kick, lawan tiba-tiba memutar pinggul melempar High Mawashi Geri ke arah kiri kepalamu.',
    initialPoseKey: 'highKick',
    options: [
      { id: 'a', label: 'Lean back sedikit melewati jangkauan kaki lalu balas Cross–Hook–Low Kick', isCorrect: true },
      { id: 'b', label: 'Membungkuk rendah ke bawah tanpa menjaga mata', isCorrect: false },
      { id: 'c', label: 'Menangkis dengan satu jari tangan lurus', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Lean back tipis menjaga pandangan tetap mengunci lawan dan memanfaatkan pegas kaki belakang untuk membalas persis saat tendangan lawan baru selesai berayun.',
    counterSteps: [
      cs('Lean Back Avoid', 'Tarik tubuh atas beberapa cm melewati ujung kaki lawan.', 'leanBack'),
      cs('Balas Cross–Hook', 'Masuk cepat mendaratkan dua pukulan berat.', 'cross'),
      cs('Tutup Low Kick', 'Sabet kaki tumpu lawan yang masih kaku.', 'lowKick'),
    ],
  },

  // ======================== BJJ GI (6 Skenario) ========================
  {
    id: 'sim-gi-1',
    discipline: 'gi',
    difficulty: 'Pemula',
    title: 'Lawan Menaruh Kedua Tangan di Lantai dari Closed Guard',
    situation:
      'Kamu berada di posisi bawah Closed Guard (Gi). Lawan kehilangan keseimbangan sejenak dan menaruh kedua telapak tangan di lantai samping rusukmu.',
    initialPoseKey: 'bjjClosedGuardBottom',
    options: [
      { id: 'a', label: 'Melepaskan kaitan kaki lalu berbaring pasif', isCorrect: false },
      { id: 'b', label: 'Buka sudut pinggul dan serang Kimura atau Armbar', isCorrect: true },
      { id: 'c', label: 'Mendorong punggung lawan tanpa pegangan tangan', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Tangan yang menempel di matras jauh dari tubuh sendiri memutus koneksi bahu. Kamu bisa langsung mengangkat pinggul ke sudut samping untuk mengunci Kimura (figure-four) atau mengayunkan kaki masuk Armbar.',
    counterSteps: [
      cs('Tangkap Lengan', 'Kunci pergelangan tangan lawan yang menempel lantai.', 'bjjClosedGuardBottom'),
      cs('Kimura Grip', 'Dudukkan badan sedikit dan bungkus bahu membentuk figure-four.', 'bjjKimura'),
    ],
  },
  {
    id: 'sim-gi-2',
    discipline: 'gi',
    difficulty: 'Pemula',
    title: 'Terjepit Berat di Bawah Side Control',
    situation:
      'Lawan sudah melewati guard dan menekan bahunya sangat berat ke rahangmu (crossface) di posisi Side Control Gi.',
    initialPoseKey: 'bjjSideControl',
    options: [
      { id: 'a', label: 'Mendorong dadanya lurus ke atas dengan kedua lengan panjang', isCorrect: false },
      { id: 'b', label: 'Buat frame tulang lengan bawah di leher & pinggul, lalu Shrimp memasukkan lutut', isCorrect: true },
      { id: 'c', label: 'Menarik kedua kaki lurus mendatar di matras', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Lengan lurus membuat otot cepat habis dan mudah terkena Armbar/Americana. Frame siku rapat memanfaatkan struktur tulang untuk membuat celah, lalu shrimping mengembalikan lutut sebagai perisai (Half Guard).',
    counterSteps: [
      cs('Pasang Frame', 'Rapatkan lengan bawah di leher/bahu dan satu lagi di pinggul lawan.', 'bjjFramingEscape'),
      cs('Hip Escape (Shrimp)', 'Dorong pinggul menjauh untuk menciptakan celah.', 'drillShrimpHipOut'),
      cs('Pulih Half Guard', 'Selipkan lutut bawah ke dalam paha lawan.', 'bjjHalfGuard'),
    ],
  },
  {
    id: 'sim-gi-3',
    discipline: 'gi',
    difficulty: 'Menengah',
    title: 'Lawan Mencekik Kerah dari Atas Mount',
    situation:
      'Lawan di posisi Mount (Gi) memasukkan kedua tangannya terlalu dalam untuk mencoba Cross-Collar Choke.',
    initialPoseKey: 'bjjMount',
    options: [
      { id: 'a', label: 'Trap lengan sisi sama + jepit kaki → Bridge & Roll (Upa)', isCorrect: true },
      { id: 'b', label: 'Menutup mata menunggu cekikan terlepas sendiri', isCorrect: false },
      { id: 'c', label: 'Mengangkat kepala ke depan sekuat mungkin', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Saat kedua tangan lawan masuk mencekik, ia kehilangan tangan penyangga (base) di samping. Menjepit satu lengan dan satu kaki pada sisi yang sama lalu melakukan jembatan tinggi (Upa) melambungkannya keluar keseimbangan.',
    counterSteps: [
      cs('Jepit Tangan & Kaki', 'Kunci lengan dan tumit sisi yang sama erat-erat.', 'bjjUpaEscape'),
      cs('Pulih ke Guard Top', 'Gulingkan badan sampai mendarat stabil di Closed Guard Top.', 'bjjClosedGuardTop'),
    ],
  },
  {
    id: 'sim-gi-4',
    discipline: 'gi',
    difficulty: 'Menengah',
    title: 'Lawan Berdiri Tegak di Hadapan De La Riva Guard',
    situation:
      'Kamu memakai Gi dan sudah mengaitkan De La Riva hook. Lawan mengontrol kedua lututmu mencoba menepis ke samping.',
    initialPoseKey: 'bjjDeLaRiva',
    options: [
      { id: 'a', label: 'Lepas semua pegangan tangan lalu tiduran rata', isCorrect: false },
      { id: 'b', label: 'Kunci pergelangan kaki & kerah silang, goyangkan keseimbangan ke sweep atau back take', isCorrect: true },
      { id: 'c', label: 'Menarik kedua kaki sejajar lurus ke depan', isCorrect: false },
    ],
    biomechanicsExplanation:
      'De La Riva hidup dari tiga titik kontak aktif: grip pergelangan kaki, grip kerah/lengan atas, dan kaki bebas di pinggul. Dengan mematahkan tumpuan tumit, ruang ke belakang punggung lawan terbuka.',
    counterSteps: [
      cs('Kuzushi DLR', 'Tarik kerah sambil menekan pinggul dengan kaki jauh.', 'bjjDeLaRiva'),
      cs('Ambil Back Control', 'Putar di bawah pinggul lawan dan pasang hooks.', 'bjjBackControl'),
    ],
  },
  {
    id: 'sim-gi-5',
    discipline: 'gi',
    difficulty: 'Lanjutan',
    title: 'Lawan Membuka Kaki di Dalam Knee Cut Pass',
    situation:
      'Saat melakukan Knee Cut Pass di Gi, lututmu sudah meluncur setengah jalan melewati paha, namun lawan mulai memasang frame di lehermu.',
    initialPoseKey: 'bjjKneeCutPass',
    options: [
      { id: 'a', label: 'Mundur kembali ke posisi berdiri jauh', isCorrect: false },
      { id: 'b', label: 'Tarik kerah jauh & rebut underhook ketat, lalu selesaikan ke Side Control', isCorrect: true },
      { id: 'c', label: 'Melepaskan pinggul lawan dan duduk bersila', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Siapa yang memenangkan underhook pada Knee Cut Pass mengendalikan arah pinggul. Dengan mengontrol kerah jauh dan underhook, bahu lawan dipaksa rata sehingga tidak mampu memulihkan guard.',
    counterSteps: [
      cs('Kunci Underhook', 'Rebut ruang bawah ketiak jauh dan tempel dada rendah.', 'bjjKneeCutPass'),
      cs('Pin Side Control', 'Selesaikan lutut lurus ke lantai mengunci bahu lawan.', 'bjjSideControl'),
    ],
  },
  {
    id: 'sim-gi-6',
    discipline: 'gi',
    difficulty: 'Lanjutan',
    title: 'Lawan Memegang Kerah & Membungkuk Berdiri',
    situation:
      'Di awal pertandingan Gi berdiri, lawan menarik kerahmu namun berat badannya condong terlalu jauh ke depan di atas tumit depan.',
    initialPoseKey: 'bjjStanding',
    options: [
      { id: 'a', label: 'Collar Drag diagonal → langsung sambar Single Leg / Back Take', isCorrect: true },
      { id: 'b', label: 'Melompat langsung ke bahu tanpa grip tangan', isCorrect: false },
      { id: 'c', label: 'Duduk lurus tanpa pegangan apa pun', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Momentum condong depan milik lawan sangat ideal dieksploitasi dengan Collar Drag: kamu cukup menyingkirkan badan ke samping sambil menjatuhkan kerahnya lurus ke ruang kosong.',
    counterSteps: [
      cs('Collar Drag', 'Jatuhkan pinggul menyamping sambil menyentak kerah.', 'collarDrag'),
      cs('Finish Single Leg', 'Tangkap kaki depan sebelum lawan sempat menyeimbangkan badan.', 'singleLeg'),
    ],
  },

  // ======================== NO-GI / LUTA LIVRE (6 Skenario) ========================
  {
    id: 'sim-nogi-1',
    discipline: 'nogi',
    difficulty: 'Pemula',
    title: 'Hand-Fighting No-Gi Melawan Pegolf/Pegulat',
    situation:
      'Tanpa kerah dan lengan dogi, lawan terus mendorong kepalamu dari posisi berdiri dengan tangan licin berkeringat.',
    initialPoseKey: 'collarTie',
    options: [
      { id: 'a', label: 'Meraba udara mencari kain kerah', isCorrect: false },
      { id: 'b', label: 'Snapdown berat → Front Headlock → Go-Behind atau Guillotine', isCorrect: true },
      { id: 'c', label: 'Berdiri tinggi tanpa mengontrol pergelangan tangan', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Dalam No-Gi/Luta Livre, snapdown menggunakan berat badanmu dan momentum mundur untuk memaku tangan lawan ke lantai—seketika membuka leher untuk Front Headlock atau Guillotine.',
    counterSteps: [
      cs('Snapdown', 'Hentak kepala lawan turun lurus ke matras.', 'snapdown'),
      cs('Front Headlock', 'Kunci tengkuk dan kontrol tricep di lantai.', 'frontHeadlock'),
      cs('Guillotine / Back', 'Tutup choke atau putar ke punggung.', 'bjjGuillotine'),
    ],
  },
  {
    id: 'sim-nogi-2',
    discipline: 'nogi',
    difficulty: 'Menengah',
    title: 'Menghadapi Butterfly Guard Lincah di No-Gi',
    situation:
      'Lawan duduk aktif dalam posisi Butterfly Guard mencoba mengangkat satu kakimu masuk ke Ashi Garami (leg lock).',
    initialPoseKey: 'bjjButterflyGuard',
    options: [
      { id: 'a', label: 'Berdiri tegak membiarkan lutut terbuka lurus ke depan', isCorrect: false },
      { id: 'b', label: 'Tutup ruang bawah dengan Body Lock Pass ketat, siku rapat', isCorrect: true },
      { id: 'c', label: 'Melompat mundur sambil melepaskan kedua lengan', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Body Lock Pass mematikan daya angkat Butterfly Guard dengan mengunci tulang pinggang tepat di bawah lutut lawan, tidak memberi ruang bagi kakinya untuk menyelip masuk ke leg entanglement.',
    counterSteps: [
      cs('Masuk Body Lock', 'Rapatkan kedua lengan memeluk punggung bawah lawan.', 'bjjBodyLockPass'),
      cs('Tembus Side Control', 'Geser lutut melewati kaki lawan dan kunci bahu.', 'bjjSideControl'),
    ],
  },
  {
    id: 'sim-nogi-3',
    discipline: 'nogi',
    difficulty: 'Lanjutan',
    title: 'Lawan Melepas Straight Ankle Lock & Menyodorkan Tumit',
    situation:
      'Dalam pertandingan No-Gi tingkat lanjut, lawan mencoba berdiri melepaskan diri dari Ashi Garami sehingga tumit luar/dalamnya terekspos.',
    initialPoseKey: 'bjjAnkleLock',
    options: [
      { id: 'a', label: 'Melepaskan lutut lawan dan lari ke belakang', isCorrect: false },
      { id: 'b', label: 'Jaga kontrol garis lutut (knee line), lalu beralih terkontrol ke Heel Hook', isCorrect: true },
      { id: 'c', label: 'Memukul betis lawan sekeras tenaga', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Kunci keamanan dan efektivitas Heel Hook No-Gi adalah menjepit erat lutut lawan agar ia tidak bisa berputar. Tanpa kontrol garis lutut, tumit mudah lolos.',
    counterSteps: [
      cs('Isolasi Lutut', 'Kunci rapat paha lawan di atas lututnya.', 'bjjAnkleLock'),
      cs('Posisi Heel Hook', 'Tampilkan kuncian tumit secara terkontrol dan aman saat latihan.', 'bjjHeelHook'),
    ],
  },
  {
    id: 'sim-nogi-4',
    discipline: 'nogi',
    difficulty: 'Pemula',
    title: 'Single Leg Takedown Tanpa Gi',
    situation:
      'Kamu berhasil menangkap satu kaki lawan di posisi berdiri No-Gi, namun ia terus melompat dengan kaki tumpu menjaga keseimbangan.',
    initialPoseKey: 'singleLeg',
    options: [
      { id: 'a', label: 'Diam berdiri memeluk kaki lurus sampai kehabisan napas', isCorrect: false },
      { id: 'b', label: 'Putar bahu lawan ke bawah (Running the Pipe) lalu langsung Knee Cut Pass', isCorrect: true },
      { id: 'c', label: 'Melepas kaki dan jatuh telentang tanpa grip', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Menarik lurus ke belakang membuat lawan mudah melompat mundur. Memutar diagonal (Running the Pipe) memaksa berat badannya jatuh melewati kaki tumpu, langsung membuka jalur Knee Cut.',
    counterSteps: [
      cs('Running the Pipe', 'Putar bahu lawan searah jarum jam ke arah lantai.', 'deAshiBarai'),
      cs('Langsung Knee Cut', 'Segera iris lutut melewati guard sebelum kakinya mengunci.', 'bjjKneeCutPass'),
    ],
  },
  {
    id: 'sim-nogi-5',
    discipline: 'nogi',
    difficulty: 'Menengah',
    title: 'Lawan Menyembunyikan Posisi di Back Control',
    situation:
      'Kamu berada di belakang punggung lawan (No-Gi), namun ia terus menarik lengan atasmu (choking arm) dengan kuat.',
    initialPoseKey: 'bjjBackControl',
    options: [
      { id: 'a', label: 'Menyilangkan kedua pergelangan kaki tepat di depan perut lawan', isCorrect: false },
      { id: 'b', label: 'Jatuh ke sisi underhook, jaga seatbelt rapat, lalu hand-fight menuju RNC', isCorrect: true },
      { id: 'c', label: 'Melompat ke depan melepaskan punggung lawan', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Menyilangkan kaki sangat berbahaya karena rawan straight ankle lock. Sisi underhook membatasi kemampuan lawan melepas punggung dan memudahkan tangan atas menyelesaikan Rear Naked Choke.',
    counterSteps: [
      cs('Seatbelt & Hooks', 'Jaga tumit aktif di dalam paha tanpa menyilang.', 'bjjBackControl'),
      cs('RNC Finish', 'Selipkan lengan di bawah dagu dan peras memutar.', 'bjjRNC'),
    ],
  },
  {
    id: 'sim-nogi-6',
    discipline: 'nogi',
    difficulty: 'Lanjutan',
    title: 'Serangan Double Leg Terblokir Sprawl Berat',
    situation:
      'Serangan Double Leg-mu terbaca! Lawan melakukan sprawl berat menekan pundakmu hampir menyentuh matras.',
    initialPoseKey: 'sprawl',
    options: [
      { id: 'a', label: 'Berhenti diam di bawah sambil menundukkan kepala lebih dalam', isCorrect: false },
      { id: 'b', label: 'Tumpukan satu tangan lalu Sit-out memutar pinggul untuk lolos ke punggung', isCorrect: true },
      { id: 'c', label: 'Melepaskan siku lebar agar mudah kena D’Arce Choke', isCorrect: false },
    ],
    biomechanicsExplanation:
      'Sit-out memanfaatkan tekanan dorong lawan agar kamu bisa meluncur di bawah ketiaknya sembari menjaga siku tetap rapat melindungi leher.',
    counterSteps: [
      cs('Sprawl Tekan', 'Jaga kepala tetap tegak dan siku rapat di rusuk.', 'sprawl'),
      cs('Sit-out Escape', 'Ayunkan pinggul duduk keluar menyamping merebut sudut.', 'sitOut'),
    ],
  },
];
