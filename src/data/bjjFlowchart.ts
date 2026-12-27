import type { BjjNode, SequenceStep } from '../types/dojo';

const st = (title: string, instruction: string, poseKey: string, durationMs = 1700): SequenceStep => ({
  title,
  instruction,
  poseKey,
  durationMs,
});

export const BJJ_NODES: BjjNode[] = [
  // BERDIRI
  {
    id: 'standing',
    title: 'Standing (Posisi Berdiri)',
    category: 'Berdiri',
    role: 'Netral',
    description:
      'Titik awal setiap pertandingan BJJ dan Luta Livre. Fokus utama adalah memenangkan grip fighting, menjaga postur pinggul rendah, dan menentukan apakah akan melakukan takedown atau menarik guard.',
    steps: [
      st('Kuda-kuda Rendah', 'Tekuk lutut, punggung lurus, dan posisikan siku rapat di rusuk.', 'bjjStanding'),
      st('Grip Fighting', 'Menangkan posisi dalam (inside control) pada tangan atau kerah lawan.', 'collarTie'),
      st('Off-Balance (Kuzushi)', 'Pancing langkah lawan dengan dorong-tarik sebelum menembak takedown.', 'snapdown'),
      st('Pilih Rute Serangan', 'Masuk Double/Single Leg atau tarik guard dengan grip aktif.', 'doubleLeg'),
    ],
    giGrip: 'Kerah tinggi (collar) + lengan dogi (sleeve) memberi tuas tarik dan dorong yang kuat untuk Collar Drag, Osoto Gari, atau Tomoe Nage.',
    nogiGrip: 'Ganti kerah/lengan dengan Inside Tie, Wrist Control, dan Underhook. Kecepatan level change dan snapdown sangat krusial tanpa gesekan kain.',
    commonMistakes: [
      'Berdiri terlalu tegak sehingga mudah kena Double Leg atau Osoto Gari.',
      'Menyodorkan leher ke depan tanpa kontrol tangan lawan.',
      'Menarik guard tanpa grip aktif yang membuat lawan langsung lewat (pass).',
    ],
    transitions: [
      { targetId: 'closed-guard-bottom', label: 'Tarik ke Closed Guard (Bottom)', type: 'offense' },
      { targetId: 'closed-guard-top', label: 'Masuk Closed Guard (Top)', type: 'pass' },
      { targetId: 'butterfly-guard', label: 'Duduk ke Butterfly Guard', type: 'offense' },
      { targetId: 'de-la-riva', label: 'Pindah ke De La Riva Guard', type: 'offense' },
      { targetId: 'side-control', label: 'Takedown ke Side Control', type: 'pass' },
      { targetId: 'guillotine', label: 'Counter Takedown → Guillotine', type: 'submission' },
    ],
  },

  // GUARD
  {
    id: 'closed-guard-bottom',
    title: 'Closed Guard (Bottom)',
    category: 'Guard',
    role: 'Bottom',
    description:
      'Posisi defensif-sekaligus-ofensif paling fundamental di BJJ. Kakimu mengunci pinggang lawan untuk mematahkan posturnya dan melancarkan sweep maupun submission klasik.',
    steps: [
      st('Kunci Pergelangan Kaki', 'Silangkan kedua kaki rapat di belakang punggung bawah lawan.', 'bjjClosedGuardBottom'),
      st('Patahkan Postur', 'Tarik lutut ke dada sambil menarik kerah/tengkuk lawan turun.', 'bjjClosedGuardBottom'),
      st('Buat Sudut', 'Geser pinggul keluar garis tengah untuk menyiapkan Armbar, Triangle, atau Sweep.', 'bjjScissorSweep'),
    ],
    giGrip: 'Kerah dalam (cross-collar) dan ujung lengan (sleeve). Gunakan sabuk untuk membatasi jarak pinggul lawan.',
    nogiGrip: 'Overhook, wrist control, atau rubber guard/collar tie. Lebih aktif memakai hip bump dan sudut cepat karena lawan mudah licin melepaskan postur.',
    commonMistakes: [
      'Membiarkan punggung menempel rata tanpa menggerakkan sudut pinggul.',
      'Lupa mengunci kaki tepat di bawah tulang belikat/pinggang sehingga lawan berdiri.',
      'Menarik hanya dengan otot tangan tanpa bantuan tarikan lutut ke dada.',
    ],
    transitions: [
      { targetId: 'armbar', label: 'Serang Armbar', type: 'submission' },
      { targetId: 'loop-choke', label: 'Serang Loop Choke (Gi)', type: 'submission' },
      { targetId: 'triangle', label: 'Serang Triangle Choke', type: 'submission' },
      { targetId: 'kimura', label: 'Serang Kimura', type: 'submission' },
      { targetId: 'guillotine', label: 'Serang Guillotine', type: 'submission' },
      { targetId: 'mount', label: 'Scissor/Hip Bump Sweep → Mount', type: 'sweep' },
      { targetId: 'half-guard', label: 'Transisi ke Half Guard', type: 'escape' },
    ],
  },
  {
    id: 'closed-guard-top',
    title: 'Closed Guard (Top)',
    category: 'Guard',
    role: 'Top',
    description:
      'Saat terjebak di dalam Closed Guard lawan, prioritas absolutmu adalah menjaga postur tegak, melindungi kedua tangan dari isolasi, dan membuka silangan kaki lawan sebelum melakukan pass.',
    steps: [
      st('Postur Tegak & Base', 'Lebarkan lutut, jaga tulang belakang lurus dan pandangan sedikit ke atas.', 'bjjClosedGuardTop'),
      st('Kontrol Pinggul/Kerah', 'Tempelkan kedua tangan menekan tulang pinggul atau memegang kedua lapel.', 'bjjClosedGuardTop'),
      st('Buka Kaitan Kaki', 'Masukkan satu lutut di tengah tulang ekor (knee-in-the-tailbone) atau berdiri rapi.', 'bjjKneeCutPass'),
    ],
    giGrip: 'Pegang kedua kerah di bawah dada (double lapel pin) atau kontrol celana pinggul agar lawan sulit mengangkat panggul.',
    nogiGrip: 'Tangan menekan tulang pinggul dan lipatan ketiak (bicep tie). Hati-hati jangan menaruh tangan di matras agar tidak terkena hip bump/kimura.',
    commonMistakes: [
      'Menaruh telapak tangan di atas matras samping badan lawan.',
      'Membungkuk maju menempelkan dada terlalu dekat tanpa mengontrol lengan.',
      'Membuka kaki dengan cara mundur panik tanpa menopang postur.',
    ],
    transitions: [
      { targetId: 'knee-cut-pass', label: 'Buka Guard → Knee Cut Pass', type: 'pass' },
      { targetId: 'toreando-pass', label: 'Berdiri → Toreando Pass', type: 'pass' },
      { targetId: 'over-under-pass', label: 'Masuk Over-Under Pass', type: 'pass' },
      { targetId: 'body-lock-pass', label: 'Masuk Body Lock Pass', type: 'pass' },
      { targetId: 'straight-ankle-lock', label: 'Serang Straight Ankle Lock', type: 'submission' },
    ],
  },
  {
    id: 'half-guard',
    title: 'Half Guard',
    category: 'Guard',
    role: 'Bottom',
    description:
      'Posisi pertarungan jarak dekat ketika kamu mengapit satu kaki lawan. Sangat penting untuk menggagalkan pass, mengambil underhook, dan mengejar back take atau deep half sweep.',
    steps: [
      st('Knee Shield & Frame', 'Posisikan badan miring menyamping (jangan rata!) dengan lutut atas membentuk perisai.', 'bjjHalfGuard'),
      st('Raih Underhook', 'Rebut posisi lengan dalam di bawah ketiak lawan secepat mungkin.', 'bjjHalfGuard'),
      st('Arahkan Serangan', 'Geser pinggul keluar ke belakang untuk back take atau sweep pinggul.', 'bjjBackControl'),
    ],
    giGrip: 'Lapel cross-face frame dan pegang ujung lengan jauh lawan. Dapat juga memakai lapel sweep (Coyote/Lucas Leite style).',
    nogiGrip: 'Sangat bergantung pada knee shield rapat, underhook rendah ke pinggul lawan, serta kontrol pergelangan untuk masuk ke Leg Entanglement (Heel Hook).',
    commonMistakes: [
      'Berbaring telentang rata membiarkan lawan meraih crossface.',
      'Membiarkan siku atas terbuka lebar (underhook kalah).',
      'Kaki yang menjepit tidak aktif mengait lutut/betis lawan.',
    ],
    transitions: [
      { targetId: 'back-control', label: 'Dog Fight → Back Take', type: 'sweep' },
      { targetId: 'loop-choke', label: 'Counter Pass → Loop Choke (Gi)', type: 'submission' },
      { targetId: 'heel-hook', label: 'No-Gi Entry → Heel Hook', type: 'submission' },
      { targetId: 'kimura', label: 'Trap Lengan → Kimura', type: 'submission' },
      { targetId: 'butterfly-guard', label: 'Mundur ke Butterfly Guard', type: 'escape' },
      { targetId: 'side-control', label: 'Gagal Jaga Frame → Side Control', type: 'escape' },
    ],
  },
  {
    id: 'butterfly-guard',
    title: 'Butterfly Guard',
    category: 'Guard',
    role: 'Bottom',
    description:
      'Guard duduk aktif menggunakan dua kait kaki di bagian dalam paha lawan. Sangat populer baik di Gi maupun No-Gi/Luta Livre karena mudah mengontrol jarak dan menciptakan elevasi.',
    steps: [
      st('Duduk Condong Depan', 'Jangan rebah rata; jaga bahu selalu di depan garis pinggul dengan kedua kait kaki hidup.', 'bjjButterflyGuard'),
      st('Kontrol Satu Sisi', 'Ambil underhook atau overhook + kontrol pergelangan tangan lawan.', 'bjjButterflyGuard'),
      st('Elevasi & Sweep', 'Jatuh menyamping ke bahu dan angkat kaki jauh lawan ke atas melewati badanmu.', 'bjjScissorSweep'),
    ],
    giGrip: 'Belt grip di atas punggung + pegangan ujung lengan membuat tarikan sweep terasa sangat ringan.',
    nogiGrip: 'Senjata utama No-Gi: pinch headlock, underhook dalam, dan 2-on-1 wrist control untuk mengangkat kaki lawan masuk ke Ashi Garami/Heel Hook.',
    commonMistakes: [
      'Duduk terlalu santai bersandar ke belakang hingga mudah didorong datar.',
      'Jarak kaki terlalu jauh dari panggul lawan.',
      'Menarik lurus ke belakang alih-alih jatuh ke bahu secara diagonal.',
    ],
    transitions: [
      { targetId: 'mount', label: 'Hook Sweep → Mount', type: 'sweep' },
      { targetId: 'loop-choke', label: 'Collar Trap → Loop Choke (Gi)', type: 'submission' },
      { targetId: 'side-control', label: 'Hook Sweep → Side Control', type: 'sweep' },
      { targetId: 'armbar', label: 'Transisi Armbar', type: 'submission' },
      { targetId: 'guillotine', label: 'Snapdown → Guillotine', type: 'submission' },
      { targetId: 'heel-hook', label: 'Elevate → Heel Hook (No-Gi)', type: 'submission' },
      { targetId: 'straight-ankle-lock', label: 'SLX → Straight Ankle Lock', type: 'submission' },
    ],
  },
  {
    id: 'de-la-riva',
    title: 'De La Riva Guard (Open Guard)',
    category: 'Guard',
    role: 'Bottom',
    description:
      'Guard terbuka modern untuk menghentikan lawan yang berdiri melewati kaki. Satu kaki melilit luar lutut depan lawan sementara kaki lain menekan pinggul jauh.',
    steps: [
      st('Kait DLR Aktif', 'Masukkan kaki depan melilit dari luar ke belakang paha lawan.', 'bjjDeLaRiva'),
      st('Jaga Jarak dengan Kaki Jauh', 'Tempelkan telapak kaki bebas di lipatan paha atau pinggul lawan.', 'bjjDeLaRiva'),
      st('Tarik Sudut', 'Goyangkan pergelangan kaki lawan untuk membawanya ke sweep atau back take (Berimbolo).', 'bjjBackControl'),
    ],
    giGrip: 'Kerah silang (cross-collar) + pergelangan kaki + ujung lengan. Cengkeraman kain membuat DLR sangat dominan di BJJ Gi.',
    nogiGrip: 'Ganti grip dengan genggaman kuat di belakang tumit/Achilles (cup heel) dan hindari membiarkan lutut terbuka lurus agar aman dari toe hold/pass.',
    commonMistakes: [
      'Kait kaki DLR terlalu dangkal sehingga mudah diinjak lepas oleh lawan.',
      'Tidak memegang pergelangan kaki sehingga lawan bebas mundur.',
      'Lupa menggunakan kaki satunya untuk mencegah lawan menindih maju.',
    ],
    transitions: [
      { targetId: 'back-control', label: 'Berimbolo / Crab Ride → Back', type: 'sweep' },
      { targetId: 'straight-ankle-lock', label: 'Entry → Straight Ankle Lock', type: 'submission' },
      { targetId: 'heel-hook', label: 'No-Gi Inside Sankaku → Heel Hook', type: 'submission' },
      { targetId: 'triangle', label: 'Kunci Bahu → Triangle', type: 'submission' },
      { targetId: 'toreando-pass', label: 'Gagal Kontrol → Toreando Pass', type: 'escape' },
    ],
  },

  // GUARD PASSES
  {
    id: 'knee-cut-pass',
    title: 'Knee Cut Pass',
    category: 'Pass',
    role: 'Top',
    description:
      'Salah satu pass paling tajam dan sering muncul di semua level. Mengiris satu lutut secara diagonal menembus paha lawan sambil mengunci bagian atas tubuhnya.',
    steps: [
      st('Paku Kaki Luar', 'Jepit satu kaki lawan ke lantai sambil melangkah masuk dengan kaki sisi satunya.', 'bjjKneeCutPass'),
      st('Rebut Underhook Atas', 'Wajib mendapatkan underhook di sisi jauh sebelum menggeser pinggul ke lantai.', 'bjjKneeCutPass'),
      st('Iris Lutut & Stabil', 'Luncurkan tulang kering lurus ke lantai melampaui pinggul menuju Side Control.', 'bjjSideControl'),
    ],
    giGrip: 'Pegang kerah jauh (far collar) + kontrol lengan bawah agar lawan tidak bisa berputar menghadapmu (frame).',
    nogiGrip: 'Gunakan cross-face kuat atau underhook dalam serta dorongan siku menjepit tulang panggul lawan untuk mematikan mobilitas.',
    commonMistakes: [
      'Lupa meraih underhook sehingga lawan langsung kabur mengambil punggungmu.',
      'Pinggul terlalu tinggi sehingga lawan mudah memasang knee shield.',
      'Kepala berada terlalu jauh ke belakang sehingga mudah terkena loop/guillotine.',
    ],
    transitions: [
      { targetId: 'side-control', label: 'Tembus ke Side Control', type: 'pass' },
      { targetId: 'knee-on-belly', label: 'Langsung Knee on Belly', type: 'pass' },
      { targetId: 'back-control', label: 'Lawan Miring → Back Control', type: 'offense' },
      { targetId: 'mount', label: 'Lanjut ke Mount', type: 'pass' },
    ],
  },
  {
    id: 'toreando-pass',
    title: 'Toreando Pass (Bullfighter)',
    category: 'Pass',
    role: 'Top',
    description:
      'Pass dinamis ala matador untuk melewati open guard. Kedua tangan mengontrol pergelangan kaki/celana lalu membuang kedua kaki ke samping.',
    steps: [
      st('Kontrol Ujung Kaki', 'Pegang erat kedua pergelangan kaki atau kain lutut celana lawan.', 'bjjToreandoPass'),
      st('Ayunkan ke Samping', 'Tekan kaki ke lantai diagonal sambil melangkah memotong sudut berlawanan.', 'bjjToreandoPass'),
      st('Kunci Dada ke Dada', 'Jatuhkan berat badan ke rusuk lawan mencegah kakinya kembali menutup.', 'bjjSideControl'),
    ],
    giGrip: 'Sangat efektif dengan pegangan kuat di bagian dalam kain lutut atau ujung celana (pants grip).',
    nogiGrip: 'Gunakan cup grip di pergelangan kaki/betis dengan lengan terkunci lurus untuk menjauhkan kakinya dari pinggulmu.',
    commonMistakes: [
      'Berlari terlalu jauh melingkar tanpa menyematkan kaki lawan ke matras.',
      'Siku terlalu bengkok sehingga lawan mudah menendang lepas.',
      'Lupa menjaga jarak saat mendarat sehingga kaki bawah lawan masuk lagi.',
    ],
    transitions: [
      { targetId: 'side-control', label: 'Kunci di Side Control', type: 'pass' },
      { targetId: 'knee-on-belly', label: 'Transisi Cepat Knee on Belly', type: 'pass' },
      { targetId: 'north-south', label: 'Putar ke North-South', type: 'pass' },
    ],
  },
  {
    id: 'over-under-pass',
    title: 'Over-Under Pass',
    category: 'Pass',
    role: 'Top',
    description:
      'Pass bertekanan berat (pressure passing) yang sangat efektif melumpuhkan guard lincah. Satu tangan di atas satu kaki, tangan lainnya mengapit di bawah kaki satunya.',
    steps: [
      st('Konfigurasi Over-Under', 'Satu lengan memeluk bawah paha lawan, lengan lainnya menekan lurus panggul/kaki bebas.', 'bjjOverUnderPass'),
      st('Kepala Rapat di Pinggul', 'Tempelkan bahu dan kepala di rusuk lawan untuk menahan dorongan kaki.', 'bjjOverUnderPass'),
      st('Keluarkan Kaki & Pin', 'Jalan berputar melangkahi kaki yang ditekan lurus lalu kunci Side Control.', 'bjjSideControl'),
    ],
    giGrip: 'Pegang kain celana tepat di lipatan lutut dan sisi sabuk jauh agar pinggul lawan benar-benar terpasung.',
    nogiGrip: 'Kunci tangan di bawah paha dekat pantat dan gunakan telapak terbuka menekan lipatan paha luar dengan kepala aktif sebagai pengganjal.',
    commonMistakes: [
      'Membiarkan kepala di tengah lurus sehingga mudah terkena triangle.',
      'Lupa menekan paha lurus hingga lawan bisa mengangkat pinggul untuk sweep.',
      'Mengangkat pinggul terlalu tinggi saat mulai berjalan melangkah.',
    ],
    transitions: [
      { targetId: 'side-control', label: 'Masuk Side Control', type: 'pass' },
      { targetId: 'mount', label: 'Langsung Langkah ke Mount', type: 'pass' },
      { targetId: 'north-south', label: 'Putar ke North-South', type: 'pass' },
    ],
  },
  {
    id: 'body-lock-pass',
    title: 'Body Lock Pass',
    category: 'Pass',
    role: 'Top',
    description:
      'Pass modern paling populer di era No-Gi dan Luta Livre. Mengunci pinggang lawan di bawah kedua lututnya untuk mematahkan kekuatan Butterfly dan Half Guard.',
    steps: [
      st('Kait Pinggang Erat', 'Selipkan kedua lengan rapat memeluk punggung bawah lawan dengan gable grip.', 'bjjBodyLockPass'),
      st('Paku Bahu & Kepala', 'Tempelkan kepala di dada lawan sisi yang hendak dilewati dan lutut di atas paha.', 'bjjBodyLockPass'),
      st('Luncurkan Lutut', 'Gulingkan pinggul lawan mendatar lalu loncatkan kaki melewati tulang keringnya.', 'bjjSideControl'),
    ],
    giGrip: 'Sama kuatnya dengan meraih sabuk belakang dan merapatkan siku memeluk tulang rusuk.',
    nogiGrip: 'Standar emas No-Gi ADCC: tidak memberi celah leg lock selama siku dijaga sangat rapat di belakang punggung lawan.',
    commonMistakes: [
      'Grip di punggung terlalu tinggi (dekat ketiak) sehingga mudah dielevasi butterfly sweep.',
      'Menaruh kepala di sisi yang salah (lawan berbalik masuk armbar/back).',
      'Jarak pinggul terlalu jauh saat mulai menggeser lutut.',
    ],
    transitions: [
      { targetId: 'half-guard', label: 'Squeeze ke Half Guard Top', type: 'pass' },
      { targetId: 'mount', label: 'Langsung Tembus ke Mount', type: 'pass' },
      { targetId: 'side-control', label: 'Stabilkan Side Control', type: 'pass' },
    ],
  },

  // KONTROL
  {
    id: 'side-control',
    title: 'Side Control',
    category: 'Kontrol',
    role: 'Top',
    description:
      'Posisi dominan fundamental setelah melewati guard. Berat badan dada menekan bahu/rusuk lawan agar ia tidak mampu memutar pinggul kembali menghadapmu.',
    steps: [
      st('Crossface & Underhook', 'Bahu satu sisi menekan rahang lawan ke arah jauh, lengan lain mengunci ketiak jauh.', 'bjjSideControl'),
      st('Kunci Pinggul Bawah', 'Rapatkan lutut bawah ke pinggang lawan agar tidak ada ruang buat framing.', 'bjjSideControl'),
      st('Distribusi Berat', 'Sebarkan berat tubuh pada dada dan jari kaki aktif (bukan lutut menumpu pasif).', 'bjjKneeOnBelly'),
    ],
    giGrip: 'Pegang kerah dekat leher (cross-collar) atau gunakan lapel jauh untuk mengikat tangan lawan.',
    nogiGrip: 'Andalkan gable grip kuat atau S-grip untuk menjaga bahu tetap menempel rendah tanpa celah untuk lawan menggeser pinggul.',
    commonMistakes: [
      'Menumpu berat badan pada kedua lutut alih-alih jari kaki yang hidup.',
      'Memberi celah di depan pinggul sehingga lawan mudah melakukan shrimping.',
      'Crossface terlalu lembek membiarkan lawan menoleh menghadapmu.',
    ],
    transitions: [
      { targetId: 'mount', label: 'Naik ke Mount', type: 'offense' },
      { targetId: 'knee-on-belly', label: 'Angkat ke Knee on Belly', type: 'offense' },
      { targetId: 'north-south', label: 'Putar ke North-South', type: 'offense' },
      { targetId: 'kimura', label: 'Isolasi Lengan → Kimura', type: 'submission' },
      { targetId: 'americana', label: 'Kunci Bahu → Americana', type: 'submission' },
      { targetId: 'framing-escape', label: 'Posisi Bawah: Framing Escape', type: 'escape' },
    ],
  },
  {
    id: 'mount',
    title: 'Mount (Full Mount)',
    category: 'Kontrol',
    role: 'Top',
    description:
      'Salah satu posisi paling dominan di BJJ, Luta Livre, maupun Kudo (bernilai 4 poin di BJJ). Kamu duduk mengangkangi dada lawan dengan akses penuh ke kuncian tangan dan leher.',
    steps: [
      st('Grapevines / High Mount', 'Rapatkan tumit di bawah paha lawan atau geser lutut tinggi masuk ke ketiaknya.', 'bjjMount'),
      st('Base Tangan Aktif', 'Siapkan satu tangan menopang lebar jika lawan mendorong atau melakukan bridging.', 'bjjMount'),
      st('Isolasi Leher/Lengan', 'Angkat siku lawan melewati kepala untuk menyiapkan Armbar atau Back Take.', 'bjjArmbar'),
    ],
    giGrip: 'Ancaman cross-collar choke memaksa lawan mengangkat kedua tangan dan membuka celah Armbar atau High Mount.',
    nogiGrip: 'Gunakan crossface kuat, grapevine kaki bawah, dan ancaman Ezekiel/Arm-Triangle untuk memancing reaksi lengan lawan.',
    commonMistakes: [
      'Duduk terlalu rendah dekat pinggul lawan sehingga mudah dijatuhkan Upa Escape.',
      'Membiarkan kaki sejajar pasif tidak mengait atau tidak merapatkan lutut.',
      'Menjulurkan tangan lurus terlalu jauh melewati kepala lawan.',
    ],
    transitions: [
      { targetId: 'armbar', label: 'S-Mount → Armbar', type: 'submission' },
      { targetId: 'americana', label: 'Pin Lengan → Americana', type: 'submission' },
      { targetId: 'triangle', label: 'Mounted Triangle', type: 'submission' },
      { targetId: 'back-control', label: 'Lawan Balik Badan → Back Control', type: 'offense' },
      { targetId: 'upa-escape', label: 'Posisi Bawah: Trap & Roll (Upa)', type: 'escape' },
      { targetId: 'elbow-knee-escape', label: 'Posisi Bawah: Elbow-Knee Escape', type: 'escape' },
    ],
  },
  {
    id: 'back-control',
    title: 'Back Control (Mengambil Punggung)',
    category: 'Kontrol',
    role: 'Top',
    description:
      'Posisi paling dominan mutlak dalam seni grappling karena lawan tidak bisa melihat atau memukulmu secara efektif sementara akses langsung ke lehernya terbuka penuh.',
    steps: [
      st('Seatbelt Grip', 'Satu lengan melingkar di atas bahu (over-hook), satu lengan di bawah ketiak (under-hook).', 'bjjBackControl'),
      st('Masukkan Hooks / Body Triangle', 'Jepit kedua tumit di bagian dalam paha lawan tanpa menyilangkan pergelangan kaki.', 'bjjBackControl'),
      st('Jatuh ke Sisi Underhook', 'Bawa lawan jatuh ke sisi lengan bawah agar kuncian RNC lebih aman dari escape.', 'bjjRNC'),
    ],
    giGrip: 'Ancaman Bow-and-Arrow Choke dengan kerah silang membuat persentase penyelesaian di Gi sangat tinggi.',
    nogiGrip: 'Kombinasikan seatbelt rapat dengan hand-fighting sistematis (straight-jacket system) sebelum mengunci RNC.',
    commonMistakes: [
      'Menyilangkan kedua pergelangan kaki di depan perut lawan (rawan ankle lock!).',
      'Jarak dada ke punggung lawan renggang sehingga ia bebas meluncur keluar.',
      'Mengunci tangan overhook lebih lemah dibanding tangan underhook.',
    ],
    transitions: [
      { targetId: 'rnc', label: 'Eksekusi Rear Naked Choke', type: 'submission' },
      { targetId: 'armbar', label: 'Transisi Armbar dari Back', type: 'submission' },
      { targetId: 'mount', label: 'Lawan Slip Keluar → Mount', type: 'offense' },
    ],
  },
  {
    id: 'knee-on-belly',
    title: 'Knee on Belly (KOB)',
    category: 'Kontrol',
    role: 'Top',
    description:
      'Posisi kontrol dinamis yang menghukum pernapasan lawan dengan tulang kering. Sangat berguna di Kudo untuk poin Kime dan di BJJ untuk memancing reaksi tangan.',
    steps: [
      st('Lutut Melintang Perut', 'Letakkan tulang kering miring tepat di atas tulang panggul dan rusuk bawah.', 'bjjKneeOnBelly'),
      st('Kaki Luar Lebar', 'Kaki jauh berdiri lebar dengan jari kaki aktif siap berpindah sudut.', 'bjjKneeOnBelly'),
      st('Tarik Kerah/Bahu', 'Tarik bahu/kerah naik untuk melipat tekanan tulang kering makin dalam.', 'kimeStrike'),
    ],
    giGrip: 'Tarik sabuk/celana pinggul dan kerah lawan untuk menciptakan efek seperti menekan tuas timbangan.',
    nogiGrip: 'Gunakan pegangan kepala (neck pull) dan lengan dekat untuk menggantikan cengkeraman kerah.',
    commonMistakes: [
      'Berat badan miring ke belakang sehingga lawan mudah mendorong lutut lepas.',
      'Jari kaki luar tidak hidup menahan putaran badan lawan.',
      'Menaruh lutut terlalu tinggi di tulang dada alih-alih area perut lunak.',
    ],
    transitions: [
      { targetId: 'mount', label: 'Meluncur ke Mount', type: 'offense' },
      { targetId: 'armbar', label: 'Step Over → Far-Side Armbar', type: 'submission' },
      { targetId: 'kimura', label: 'Tangan Dorong Lutut → Kimura', type: 'submission' },
      { targetId: 'side-control', label: 'Kembali Stabil ke Side Control', type: 'offense' },
    ],
  },
  {
    id: 'north-south',
    title: 'North-South',
    category: 'Kontrol',
    role: 'Top',
    description:
      'Posisi kepala-ke-kepala (69) yang mematikan hampir semua upaya shrimping lawan dan menyediakan transisi halus ke Kimura maupun North-South Choke.',
    steps: [
      st('Berputar dari Side', 'Geser dada melingkari kepala lawan menuju arah berlawanan.', 'bjjNorthSouth'),
      st('Jepit Telinga/Bahu', 'Rapatkan kedua ketiakmu mengunci kedua sisi tulang bahu lawan.', 'bjjNorthSouth'),
      st('Tunggu Kesempatan Siku', 'Saat lawan mendorong ke atas, segera sambar lengannya untuk Kimura.', 'bjjKimura'),
    ],
    giGrip: 'Pegang kedua bagian celana dekat sabuk (belt line) untuk menghentikan putaran pinggul lawan.',
    nogiGrip: 'Sangat tajam untuk memancing reaksi lengan dan langsung menutup North-South Choke (favorit Marcelo Garcia).',
    commonMistakes: [
      'Pinggul terlalu tinggi sehingga lawan mudah memutar badan kembali ke guard.',
      'Lengan bawah tidak rapat mengapit sisi kepala lawan.',
    ],
    transitions: [
      { targetId: 'kimura', label: 'Serang North-South Kimura', type: 'submission' },
      { targetId: 'side-control', label: 'Geser ke Side Control Sisi Lain', type: 'offense' },
      { targetId: 'back-control', label: 'Lawan Turtle → Back Take', type: 'offense' },
    ],
  },

  // SUBMISSIONS
  {
    id: 'loop-choke',
    title: 'Loop Choke (Spesialis Gi)',
    category: 'Submission',
    role: 'Bottom',
    description:
      'Salah satu cekikan paling licik dan eksplosif di BJJ Gi. Dari grip kerah silang sederhana, kepala lawan dimasukkan ke bawah lengan membentuk lingkaran cekikan (*loop*) yang mengunci leher sangat cepat.',
    steps: [
      st('Duduk & Grip Kerah Dalam', 'Ambil cross-collar grip 4 jari dalam di sisi leher lawan (ibu jari di luar) sambil duduk aktif di guard.', 'bjjLoopChokeGrip', 1700),
      st('Umpan & Tarik Kepala', 'Gunakan tangan bebas atau dorongan ringan untuk menundukkan kepala lawan tepat di bawah ketiak/lengan cekikmu.', 'bjjLoopChokeDuck', 1700),
      st('Kunci Loop di Tengkuk', 'Selipkan lengan bebas melewati bawah dagu menuju tengkuk lawan sehingga lengan cekik melilit seperti lingkaran.', 'bjjLoopChokeFinish', 1800),
      st('Putar Pinggul & Peras', 'Geser pinggul menyamping sambil menarik siku cekik rapat ke dada sampai lawan mengetuk (tap).', 'bjjLoopChokeFinish', 1800),
    ],
    giGrip: 'Wajib menggunakan cengkeraman 4 jari dalam kerah (cross-collar) yang dalam; semakin kuat dan rapat kain lapel tertarik, semakin cepat cekikan masuk.',
    nogiGrip: 'Tidak berlaku murni di No-Gi tanpa kerah. Sebagai padanan di Luta Livre / No-Gi, gunakan Snapdown menuju Guillotine atau Darce Choke.',
    commonMistakes: [
      'Grip kerah terlalu dangkal (di dada bawah) sehingga ruang loop terlalu longgar.',
      'Tetap diam datar telentang bukannya menjatuhkan sudut pinggul menyamping saat memeras.',
      'Membiarkan lawan langsung memeluk pinggul dan lolos melompati kaki (cross-side escape).',
    ],
    transitions: [
      { targetId: 'closed-guard-bottom', label: 'Reset ke Closed Guard', type: 'escape' },
      { targetId: 'guillotine', label: 'No-Gi Padanan → Guillotine', type: 'submission' },
    ],
  },
  {
    id: 'rnc',
    title: 'Rear Naked Choke (RNC / Mata-Leão)',
    category: 'Submission',
    role: 'Top',
    description:
      'Raja dari semua submission grappling. Menutup kedua arteri karotis di sisi leher lawan secara cepat, bersih, dan sangat efektif di Gi, No-Gi, maupun Kudo.',
    steps: [
      st('Kunci Leher', 'Selipkan lengan bawah (choking arm) rata di bawah dagu lawan hingga siku lurus di depan tenggorokan.', 'bjjRNC'),
      st('Bentuk Grip RNC', 'Pegang otot bisep tangan satunya lalu selipkan telapak kedua di belakang kepala lawan.', 'bjjRNC'),
      st('Peras Memutar', 'Tarik kedua bahu ke belakang dan dorong dada rapat tanpa mendorong kepala lawan terlalu jauh ke depan.', 'bjjRNC'),
    ],
    giGrip: 'Gunakan RNC klasik atau konversi cepat ke Collar Choke jika dagu lawan menempel kuat.',
    nogiGrip: 'Senjata utama Luta Livre & ADCC. Pakai teknik one-arm RNC atau peras dengan siku menekan tulang belikat sendiri.',
    commonMistakes: [
      'Menarik terlalu jauh di depan dagu (crank) tanpa meluruskan sudut tulang lengan di leher.',
      'Lupa mengunci lengan kedua di belakang tengkuk lawan.',
      'Menyodorkan tangan terlalu jauh ke luar hingga mudah ditarik lepas.',
    ],
    transitions: [
      { targetId: 'back-control', label: 'Reset ke Back Control', type: 'offense' },
      { targetId: 'armbar', label: 'Transisi ke Armbar', type: 'submission' },
    ],
  },
  {
    id: 'armbar',
    title: 'Armbar (Juji Gatame)',
    category: 'Submission',
    role: 'Top',
    description:
      'Kuncian hiperekstensi sendi siku yang dapat dilancarkan dari Guard, Mount, Side Control, maupun Back Control dengan tuas penuh pinggul.',
    steps: [
      st('Putar Sudut 90°', 'Geser badan tegak lurus terhadap tubuh lawan sambil mengapit satu bahunya.', 'bjjArmbar'),
      st('Kaki Melewati Wajah', 'Ayunkan betis melintasi wajah lawan dan jepit kedua lutut sangat rapat.', 'bjjArmbar'),
      st('Ibu Jari Menghadap Atas', 'Kunci pergelangan tangan di dada lalu angkat pinggul perlahan sambil menarik tangan ke bawah.', 'bjjArmbar'),
    ],
    giGrip: 'Genggaman kerah/lengan membantu menahan tubuh lawan agar tidak mudah menarik siku keluar atau berdiri (stack).',
    nogiGrip: 'Tanpa gesekan kain, jepitan lutut di sekitar bahu (squeeze knees) dan kontrol pergelangan harus 100% rapat.',
    commonMistakes: [
      'Kedua lutut terbuka lebar sehingga lawan bebas menarik siku keluar (hitchhiker escape).',
      'Kaki di atas wajah terlalu ringan dan tidak menekan leher turun.',
      'Ibu jari lawan menghadap ke samping bukannya menghadap ke langit-langit.',
    ],
    transitions: [
      { targetId: 'triangle', label: 'Lawan Tarik Tangan → Triangle', type: 'submission' },
      { targetId: 'mount', label: 'Lepas Kembali ke Mount', type: 'offense' },
      { targetId: 'closed-guard-bottom', label: 'Kembali ke Closed Guard', type: 'escape' },
    ],
  },
  {
    id: 'triangle',
    title: 'Triangle Choke (Sankaku Jime)',
    category: 'Submission',
    role: 'Bottom',
    description:
      'Kuncian leher ikonik BJJ yang menjebak satu lengan dan leher lawan di antara segitiga kakimu.',
    steps: [
      st('Pisahkan Lengan', 'Dorong satu tangan lawan masuk ke perut sementara satu tangan lain tetap di luar.', 'bjjTriangle'),
      st('Tutup Segitiga', 'Angkat pinggul tinggi melingkarkan belakang lutut pada pergelangan kaki bebas.', 'bjjTriangle'),
      st('Buat Sudut & Tekan', 'Geser tubuh 45–90° menghadap telinga lawan sambil menarik kepala turun perlahan.', 'bjjTriangle'),
    ],
    giGrip: 'Mengontrol kerah atas membantu mematikan postur sehingga lawan tidak bisa mengangkat kepala.',
    nogiGrip: 'Wajib cepat menutup pergelangan kaki sendiri (shin pull) dan meraih sisi dalam paha (underhook leg) agar lawan tidak berdiri.',
    commonMistakes: [
      'Tetap berbaring lurus menghadap lawan tanpa memotong sudut pinggul.',
      'Menyilangkan punggung kaki terlalu rendah (tidak di belakang lutut).',
      'Lupa menggeser lengan lawan melintasi garis tengah dada.',
    ],
    transitions: [
      { targetId: 'armbar', label: 'Buka Lengan → Armbar', type: 'submission' },
      { targetId: 'kimura', label: 'Transisi → Kimura', type: 'submission' },
      { targetId: 'closed-guard-bottom', label: 'Kembali Closed Guard', type: 'escape' },
    ],
  },
  {
    id: 'kimura',
    title: 'Kimura (Gyaku Ude Garami)',
    category: 'Submission',
    role: 'Top',
    description:
      'Grip figure-four legendaris yang pertama kali dipopulerkan Masahiko Kimura terhadap Helio Gracie. Mengunci rotasi bahu ke arah punggung dan berfungsi sebagai sistem kontrol luar biasa.',
    steps: [
      st('Raih Pergelangan', 'Kunci pergelangan tangan lawan yang menyentuh lantai dengan satu tangan.', 'bjjKimura'),
      st('Bentuk Figure-Four', 'Tangan bebas melingkar di atas bahu/siku lawan lalu menggenggam pergelangan tanganmu sendiri.', 'bjjKimura'),
      st('Putar ke Belakang Kepala', 'Tarik siku rapat ke tubuh lawan lalu dorong pergelangan tangannya naik ke arah tulang belikat.', 'bjjKimura'),
    ],
    giGrip: 'Lawan sering memegang sabuk/celana sendiri untuk bertahan—gunakan sentakan pinggul memutar keluar untuk melepasnya.',
    nogiGrip: 'Dikenal sebagai Kimura Trap System: dipakai untuk sweep, guard pass, maupun langsung menuju Back Control.',
    commonMistakes: [
      'Menggunakan ibu jari di grip (gunakan monkey grip / thumbless).',
      'Membiarkan siku lawan menjauh dari rusuk sehingga torsinya hilang.',
      'Lupa mengunci badan/kepala lawan agar ia tidak bisa berguling keluar.',
    ],
    transitions: [
      { targetId: 'back-control', label: 'Kimura Trap → Back Control', type: 'offense' },
      { targetId: 'armbar', label: 'Lawan Luruskan Tangan → Armbar', type: 'submission' },
      { targetId: 'side-control', label: 'Reset ke Side Control', type: 'offense' },
    ],
  },
  {
    id: 'americana',
    title: 'Americana (Ude Garami / Keylock)',
    category: 'Submission',
    role: 'Top',
    description:
      'Kuncian rotasi eksternal bahu yang sangat efektif dari Side Control dan Mount ketika lawan mencoba mendorong dadamu ke atas.',
    steps: [
      st('Paku Pergelangan', 'Gunakan kedua tangan untuk menyematkan pergelangan tangan lawan mendatar ke matras.', 'bjjAmericana'),
      st('Bentuk Kunci Siku', 'Selipkan lengan bebas di bawah siku lawan dan raih pergelangan tanganmu sendiri.', 'bjjAmericana'),
      st('Sapu ke Pinggul', 'Pertahankan punggung tangan lawan tetap menempel di matras sambil menarik sikunya ke arah pinggul.', 'bjjAmericana'),
    ],
    giGrip: 'Dapat memaksimalkan berat badan dada agar lawan tidak punya ruang mengangkat bahu.',
    nogiGrip: 'Salah satu submission pemula paling sering berhasil di Luta Livre maupun BJJ No-Gi dari Mount.',
    commonMistakes: [
      'Siku lawan dibiarkan terangkat menjauh dari lantai saat diputar.',
      'Hanya mengandalkan tenaga jari alih-alih monkey grip yang rapat.',
    ],
    transitions: [
      { targetId: 'armbar', label: 'Lawan Luruskan Tangan → Armbar', type: 'submission' },
      { targetId: 'back-control', label: 'Lawan Miring → Back Control', type: 'offense' },
      { targetId: 'mount', label: 'Kembali Stabil ke Mount', type: 'offense' },
    ],
  },
  {
    id: 'guillotine',
    title: 'Guillotine Choke',
    category: 'Submission',
    role: 'Bottom',
    description:
      'Kuncian leher depan yang menjadi senjata utama untuk menghukum lawan yang menembak takedown rendah dengan kepala ceroboh.',
    steps: [
      st('Lingkarkan Leher', 'Jepit leher lawan tepat di lipatan siku (bukan tulang lengan jauh) saat kepalanya menunduk.', 'bjjGuillotine'),
      st('Kunci Tangan', 'Satukan kedua tangan di bawah dada lawan dan pastikan siku atas tetap tinggi.', 'bjjGuillotine'),
      st('Tutup Guard & Lengkungan', 'Ambil closed guard agar lawan tidak melompat ke samping lalu lipat rusuk menghadap lututmu.', 'bjjGuillotine'),
    ],
    giGrip: 'Lebih jarang dipakai dibanding No-Gi karena gesekan kain menghambat luncuran tangan, tapi tetap mematikan saat counter double leg.',
    nogiGrip: 'Senjata nomor satu No-Gi dan Kudo! Gunakan High-Elbow Guillotine (Marcelotine) untuk tekanan tajam tanpa butuh tenaga besar.',
    commonMistakes: [
      'Ditarik terlalu lurus ke belakang (sekadar menarik leher) alih-alih melipat badan ke depan.',
      'Lupa menahan pinggul lawan sehingga ia melompat ke sisi berlawanan (Von Flue risk).',
    ],
    transitions: [
      { targetId: 'mount', label: 'High-Elbow Roll → Mount Finish', type: 'sweep' },
      { targetId: 'closed-guard-bottom', label: 'Lepas ke Closed Guard', type: 'escape' },
    ],
  },
  {
    id: 'straight-ankle-lock',
    title: 'Straight Ankle Lock (Ashi Garami)',
    category: 'Submission',
    role: 'Bottom',
    description:
      'Kuncian kaki pertama yang legal bahkan bagi sabuk putih di BJJ. Menekan tulang lengan bawah tepat di tendon Achilles dan pergelangan kaki lawan.',
    steps: [
      st('Kunci Ashi Garami', 'Masukkan satu kaki menekan pinggul lawan dan kaki luar melilit erat di bawah pantatnya.', 'bjjAnkleLock'),
      st('Posisi Blade Lengan', 'Tutup bagian tipis tulang pergelangan tangan tepat di atas tonjolan tumit lawan.', 'bjjAnkleLock'),
      st('Arch ke Samping', 'Rebah menyamping (bukan lurus ke belakang) dan busungkan dada memanjangkan ujung kaki lawan.', 'bjjAnkleLock'),
    ],
    giGrip: 'Di Gi, kamu bisa memegang kerah jauh atau ujung lengan sendiri agar tarikan tidak mudah terlepas.',
    nogiGrip: 'Gunakan pegangan tangan menempel erat di rusuk (short grip) dan bersiaplah untuk bertransisi ke Heel Hook jika aturan mengizinkan.',
    commonMistakes: [
      'Menarik terlalu ke atas di betis lawan (efeknya lemah).',
      'Jepit lutut kaki terlalu longgar sehingga lawan dengan mudah menarik kakinya keluar.',
    ],
    transitions: [
      { targetId: 'heel-hook', label: 'No-Gi Switch → Heel Hook', type: 'submission' },
      { targetId: 'butterfly-guard', label: 'Buka ke Butterfly Guard', type: 'escape' },
    ],
  },
  {
    id: 'heel-hook',
    title: 'Heel Hook (Khusus No-Gi / Luta Livre)',
    category: 'Submission',
    role: 'Bottom',
    nogiEmphasis: true,
    description:
      'Kuncian rotasi kaki dan lutut paling berbahaya di kompetisi No-Gi/ADCC dan sejarah Luta Livre. Wajib dilatih dengan kontrol super hati-hati dan langsung tap saat terkunci.',
    steps: [
      st('Kontrol Garis Lutut', 'Wajib menjepit erat paha lawan di atas lututnya (mis. Inside Sankaku / Saddle) sebelum mengunci kaki.', 'bjjHeelHook'),
      st('Bentuk Kait Tumit', 'Tahan jari kaki di ketiak dan lingkarkan tulang pergelangan tepat di bawah tumit lawan.', 'bjjHeelHook'),
      st('Rotasi Sangat Terkontrol', 'Di latihan, cukup tunjukkan posisi terkunci—jangan pernah memelintir cepat karena cedera ligamen tidak memberi rasa sakit peringatan dini!', 'bjjHeelHook'),
    ],
    giGrip: 'ILEGAL di hampir semua turnamen BJJ Gi (IBJJF). Gunakan Straight Ankle Lock sebagai alternatif aman di mode Gi.',
    nogiGrip: 'Ikonik di Luta Livre & ADCC modern. Fokus utama adalah kontrol garis lutut (knee line control) dan cengkeraman kuat tanpa mengandalkan kekuatan kasar.',
    commonMistakes: [
      'Memelintir keras saat sparring latihan (sangat berisiko merobek ACL/meniskus).',
      'Lupa mengunci pinggul lawan sehingga ia bisa berputar (rolling escape) keluar.',
      'Mengejar tumit sebelum lutut lawan benar-benar terisolasi.',
    ],
    transitions: [
      { targetId: 'straight-ankle-lock', label: 'Opsi Aman → Straight Ankle Lock', type: 'submission' },
      { targetId: 'back-control', label: 'Crab Ride → Back Take', type: 'offense' },
    ],
  },

  // ESCAPES
  {
    id: 'upa-escape',
    title: 'Trap & Roll Escape (Upa)',
    category: 'Escape',
    role: 'Bottom',
    description:
      'Jalan keluar paling dasar dari posisi Mount ketika lawan menumpukan beratnya terlalu dekat atau mencoba mencekikmu.',
    steps: [
      st('Jepit Tangan (Trap)', 'Sambar satu lengan lawan di siku dan pergelangan lalu tarik menempel ke dadamu.', 'bjjUpaEscape'),
      st('Jepit Kaki (Pin Foot)', 'Kait kaki lawan di sisi yang sama agar ia tidak punya tumpuan saat digulingkan.', 'bjjUpaEscape'),
      st('Bridge & Roll (Upa)', 'Tarik tumit dekat bokong, angkat pinggul tinggi ke langit lalu putar bahu ke arah lengan yang dijepit.', 'bjjUpaEscape'),
    ],
    giGrip: 'Pegang siku/sleeve kuat agar lawan tidak sempat melepaskan tangan ke matras untuk menopang (base).',
    nogiGrip: 'Lebih efektif memakai overhook rapat memeluk lengan dekat dan mengempit pergelangan tangan di tulang rusuk.',
    commonMistakes: [
      'Mendorong lurus ke samping bukannya mengangkat pinggul tinggi ke atas terlebih dulu.',
      'Hanya menjepit tangan tanpa menjepit kaki di sisi yang sama.',
    ],
    transitions: [
      { targetId: 'closed-guard-top', label: 'Mendarat di Closed Guard (Top)', type: 'escape' },
    ],
  },
  {
    id: 'elbow-knee-escape',
    title: 'Elbow-Knee Escape (Shrimp dari Mount)',
    category: 'Escape',
    role: 'Bottom',
    description:
      'Teknik keluar dari Mount paling andal melawan lawan berpengalaman yang selalu menjaga base tangan lebar.',
    steps: [
      st('Frame & Miring Badan', 'Buat frame lengan rapat di pinggul lawan dan miringkan badan ke satu sisi.', 'bjjElbowKneeEscape'),
      st('Shrimp & Selipkan Lutut', 'Dorong pinggul menjauh lalu masukkan lutut bawah ke bawah paha lawan untuk merebut Half Guard.', 'bjjElbowKneeEscape'),
      st('Ulangi ke Sisi Sebaliknya', 'Lepas kaki atas untuk kembali masuk ke Full Closed Guard.', 'bjjHalfGuard'),
    ],
    giGrip: 'Pegang pinggang celana/sabuk untuk memperbesar jarak saat menyelinapkan lutut.',
    nogiGrip: 'Jaga kedua siku menempel di rusuk sendiri (T-Rex arms) supaya terhindar dari armbar saat menggeser pinggul.',
    commonMistakes: [
      'Mendorong lurus dada lawan dengan lengan lurus (sangat mudah di-armbar!).',
      'Berbaring datar tanpa menyampingkan tulang rusuk.',
    ],
    transitions: [
      { targetId: 'half-guard', label: 'Pulih ke Half Guard', type: 'escape' },
      { targetId: 'closed-guard-bottom', label: 'Pulih Penuh ke Closed Guard', type: 'escape' },
    ],
  },
  {
    id: 'framing-escape',
    title: 'Framing & Hip Escape (dari Side Control)',
    category: 'Escape',
    role: 'Bottom',
    description:
      'Fondasi pertahanan di bawah Side Control: gunakan struktur tulang lengan bawah (frame), bukan kekuatan otot bisep, untuk memulihkan ruang guard.',
    steps: [
      st('Buat Frame Leher & Pinggul', 'Satu lengan bawah membentang rapat di leher/bahu lawan, satu lagi mengganjal tulang pinggul.', 'bjjFramingEscape'),
      st('Bridge Kecil → Shrimp', 'Angkat pinggul sedikit untuk mencuri ruang lalu geser bokong mundur (shrimp).', 'drillShrimpHipOut'),
      st('Masukkan Lutut (Recover)', 'Dorong lutut bawah masuk melewati tulang rusuk lawan menuju Closed Guard atau Half Guard.', 'bjjHalfGuard'),
    ],
    giGrip: 'Dapat menahan lipatan kerah atau sabuk agar lawan sulit menekan bahu kembali.',
    nogiGrip: 'Sangat cepat memakai frame tulang lengan bawah rapat dan transisi ke underhook menuju single leg scramble.',
    commonMistakes: [
      'Mendorong dada lawan memakai kedua lengan lurus ke atas.',
      'Menyodorkan leher atau tetap rata membiarkan lawan mengunci crossface.',
    ],
    transitions: [
      { targetId: 'half-guard', label: 'Pulih ke Half Guard', type: 'escape' },
      { targetId: 'closed-guard-bottom', label: 'Pulih ke Closed Guard', type: 'escape' },
      { targetId: 'butterfly-guard', label: 'Pindah ke Butterfly Guard', type: 'escape' },
    ],
  },
];

export function getBjjNode(id: string): BjjNode {
  return BJJ_NODES.find((node) => node.id === id) ?? BJJ_NODES[0];
}
