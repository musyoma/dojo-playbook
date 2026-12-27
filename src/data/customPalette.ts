export interface PaletteMove {
  id: string;
  label: string;
  group:
    | 'Footwork'
    | 'Punches'
    | 'Elbows'
    | 'Knees'
    | 'Headbutt'
    | 'Kicks'
    | 'Clinch & Takedown'
    | 'Ground Kime';
  poseKey: string;
  instruction: string;
  durationMs?: number;
}

export const PALETTE_GROUPS: PaletteMove['group'][] = [
  'Footwork',
  'Punches',
  'Elbows',
  'Knees',
  'Headbutt',
  'Kicks',
  'Clinch & Takedown',
  'Ground Kime',
];

export const CUSTOM_MOVE_PALETTE: PaletteMove[] = [
  // Footwork & Defense
  { id: 'mv-stance', label: 'Stance Guard', group: 'Footwork', poseKey: 'stance', instruction: 'Kembali ke kuda-kuda seimbang dengan tangan rapat.' },
  { id: 'mv-slip', label: 'Slip Keluar', group: 'Footwork', poseKey: 'slip', instruction: 'Geser kepala keluar dari garis lurus serangan lawan.' },
  { id: 'mv-roll', label: 'Bob & Weave (Roll)', group: 'Footwork', poseKey: 'roll', instruction: 'Menyelam huruf U di bawah lintasan hook lawan.' },
  { id: 'mv-parry', label: 'Parry Jab', group: 'Footwork', poseKey: 'parry', instruction: 'Tepis pukulan lurus lawan keluar jalur.' },
  { id: 'mv-check', label: 'Check Low Kick', group: 'Footwork', poseKey: 'checkKick', instruction: 'Angkat tulang kering serong 45° menahan low kick.' },
  { id: 'mv-lean', label: 'Lean Back', group: 'Footwork', poseKey: 'leanBack', instruction: 'Tarik tubuh atas ke belakang menghindari tendangan kepala.' },

  // Punches
  { id: 'mv-jab', label: 'Jab', group: 'Punches', poseKey: 'jab', instruction: 'Pukulan lurus cepat tangan depan menutup visor lawan.' },
  { id: 'mv-cross', label: 'Cross', group: 'Punches', poseKey: 'cross', instruction: 'Putar pinggul penuh dan kirim straight kanan ke wajah.' },
  { id: 'mv-lhook', label: 'Lead Hook', group: 'Punches', poseKey: 'leadHook', instruction: 'Siku 90° sejajar lantai memotong sisi helm lawan.' },
  { id: 'mv-rhook', label: 'Rear Hook', group: 'Punches', poseKey: 'rearHook', instruction: 'Putar bahu kanan menyambar pelipis lawan.' },
  { id: 'mv-bhook', label: 'Body Hook', group: 'Punches', poseKey: 'bodyHook', instruction: 'Turunkan level dan hantam area liver/rusuk.' },
  { id: 'mv-upper', label: 'Uppercut', group: 'Punches', poseKey: 'uppercut', instruction: 'Dorong dari kaki ke atas menuju bawah dagu visor.' },
  { id: 'mv-over', label: 'Overhand', group: 'Punches', poseKey: 'overhand', instruction: 'Pukulan melengkung tinggi melewati jab lawan.' },

  // Elbows
  { id: 'mv-lelbow', label: 'Lead Elbow', group: 'Elbows', poseKey: 'leadElbow', instruction: 'Ayunkan siku depan horizontal sejajar rahang.' },
  { id: 'mv-relbow', label: 'Rear Elbow', group: 'Elbows', poseKey: 'rearElbow', instruction: 'Putar pinggul penuh dengan siku belakang tajam.' },
  { id: 'mv-uelbow', label: 'Rising Up-Elbow', group: 'Elbows', poseKey: 'upElbow', instruction: 'Tancapkan siku vertikal membelah celah tengah guard.' },
  { id: 'mv-selbow', label: 'Spinning Back Elbow', group: 'Elbows', poseKey: 'spinBackElbow', instruction: 'Putar bahu penuh melempar siku belakang kejutan.' },

  // Knees
  { id: 'mv-knee', label: 'Step-in Knee', group: 'Knees', poseKey: 'knee', instruction: 'Dorong pinggul ke depan menusuk ulu hati dengan lutut.' },
  { id: 'mv-cknee', label: 'Clinch Knee', group: 'Knees', poseKey: 'clinchKnee', instruction: 'Tarik tengkuk turun ke arah lutut eksplosif.' },

  // Headbutt
  { id: 'mv-zutsuki', label: 'Zutsuki (Headbutt)', group: 'Headbutt', poseKey: 'headbutt', instruction: 'Tarik kerah ganda dan dorong dahi helm SuperSafe maju.' },

  // Kicks
  { id: 'mv-low', label: 'Rear Low Kick', group: 'Kicks', poseKey: 'lowKick', instruction: 'Pivot 90° dan tebas paha luar dengan tulang kering.' },
  { id: 'mv-inlow', label: 'Inside Low Kick', group: 'Kicks', poseKey: 'insideLowKick', instruction: 'Sapukan tulang kering cepat ke paha dalam lawan.' },
  { id: 'mv-bodyk', label: 'Rear Body Kick', group: 'Kicks', poseKey: 'bodyKick', instruction: 'Putar pinggul penuh menghantam rusuk samping lawan.' },
  { id: 'mv-switch', label: 'Switch Body Kick', group: 'Kicks', poseKey: 'switchKick', instruction: 'Tukar kaki cepat lalu hantam sisi kanan perut lawan.' },
  { id: 'mv-high', label: 'High Mawashi Kick', group: 'Kicks', poseKey: 'highKick', instruction: 'Pivot 180° dan ayunkan kaki tinggi ke samping helm.' },
  { id: 'mv-qmark', label: 'Question Mark Kick', group: 'Kicks', poseKey: 'questionMarkKick', instruction: 'Tipu lutut depan lalu balik pinggul menukik ke kepala.' },
  { id: 'mv-axe', label: 'Axe Kick', group: 'Kicks', poseKey: 'axeKick', instruction: 'Angkat kaki lurus lalu jatuhkan tumit di atas helm.' },
  { id: 'mv-teep', label: 'Mae Geri / Teep', group: 'Kicks', poseKey: 'frontKick', instruction: 'Dorong perut dengan bola kaki menjaga jarak aman.' },
  { id: 'mv-spin', label: 'Ushiro Geri', group: 'Kicks', poseKey: 'spinBackKick', instruction: 'Spotting lewat bahu lalu tembak tumit lurus ke belakang.' },

  // Clinch & Takedown (16 Teknik Lengkap + Setup Clinch)
  { id: 'mv-collar', label: 'Collar Tie Grip', group: 'Clinch & Takedown', poseKey: 'collarTie', instruction: 'Kait kerah/tengkuk untuk mengontrol postur kepala lawan.' },
  { id: 'mv-dblcollar', label: 'Double Collar Grip', group: 'Clinch & Takedown', poseKey: 'doubleCollar', instruction: 'Kunci kedua kerah atas dogi untuk clinch berat.' },
  { id: 'mv-lvl', label: 'Level Change', group: 'Clinch & Takedown', poseKey: 'levelChange', instruction: 'Tekuk lutut tajam turun di bawah garis serang.' },
  { id: 'mv-osoto', label: 'Osoto Gari', group: 'Clinch & Takedown', poseKey: 'osotoGari', instruction: 'Tarik beban ke tumit belakang lalu sapu kaki luarnya.' },
  { id: 'mv-ouchi', label: 'Ouchi Gari', group: 'Clinch & Takedown', poseKey: 'ouchiGari', instruction: 'Dorong bahu mundur dan kait paha dalam lawan.' },
  { id: 'mv-ogoshi', label: 'O Goshi', group: 'Clinch & Takedown', poseKey: 'oGoshi', instruction: 'Underhook pinggang, putar pinggul masuk rendah lalu banting.' },
  { id: 'mv-seoi', label: 'Ippon Seoi Nage', group: 'Clinch & Takedown', poseKey: 'ipponSeoi', instruction: 'Kunci lengan di bahu dan putar punggung 180° untuk melempar.' },
  { id: 'mv-uchi', label: 'Uchi Mata', group: 'Clinch & Takedown', poseKey: 'uchiMata', instruction: 'Sabit paha dalam lawan tinggi sambil menarik bahunya ke matras.' },
  { id: 'mv-deashi', label: 'De Ashi Barai', group: 'Clinch & Takedown', poseKey: 'deAshiBarai', instruction: 'Pancing langkah lalu sapu pergelangan kaki tepat sebelum menapak.' },
  { id: 'mv-tani', label: 'Tani Otoshi', group: 'Clinch & Takedown', poseKey: 'taniOtoshi', instruction: 'Rebahkan badan ke samping sambil mengganjal kedua tumit belakang.' },
  { id: 'mv-tomoe', label: 'Tomoe Nage', group: 'Clinch & Takedown', poseKey: 'tomoeNage', instruction: 'Rebahkan punggung, kaki di perut/pinggul lalu lontar ke Mount.' },
  { id: 'mv-dbl', label: 'Double Leg Takedown', group: 'Clinch & Takedown', poseKey: 'doubleLeg', instruction: 'Tempel kepala ke rusuk dan dorong kedua paha diagonal.' },
  { id: 'mv-sgl', label: 'Single Leg (Pipe)', group: 'Clinch & Takedown', poseKey: 'singleLeg', instruction: 'Jepit satu kaki di antara lutut dan putar mundur (running the pipe).' },
  { id: 'mv-ankle', label: 'Ankle Pick', group: 'Clinch & Takedown', poseKey: 'anklePick', instruction: 'Tarik kepala turun-maju lalu sambar tumit depan sambil mendorong kepala.' },
  { id: 'mv-snap', label: 'Snapdown → Go-Behind', group: 'Clinch & Takedown', poseKey: 'snapdown', instruction: 'Sentak tengkuk tajam ke bawah hingga tangan lawan menyentuh matras.' },
  { id: 'mv-armdrag', label: 'Arm Drag → Inside Trip', group: 'Clinch & Takedown', poseKey: 'armDrag', instruction: 'Sentak lengan menyilang tubuh membuka punggung dan ganjal kaki dalam.' },
  { id: 'mv-bodylock', label: 'Body Lock Takedown', group: 'Clinch & Takedown', poseKey: 'tdBodyLockTrip', instruction: 'Kunci gable grip di pinggang, rapatkan pinggul, lalu ganjal kaki luar.' },
  { id: 'mv-sprawl', label: 'Sprawl Defense', group: 'Clinch & Takedown', poseKey: 'sprawl', instruction: 'Lempar kedua kaki ke belakang dan tekan pinggul berat ke bahu lawan.' },
  { id: 'mv-whizzer', label: 'Whizzer / Overhook Defense', group: 'Clinch & Takedown', poseKey: 'tdWhizzerEntry', instruction: 'Masukkan overhook kuat dan putar pinggul mematahkan drive takedown.' },

  // Ground Kime
  { id: 'mv-kime', label: 'Kime Strike', group: 'Ground Kime', poseKey: 'kimeStrike', instruction: 'Tunjukkan simulasi pukulan kontrol bersih untuk poin Kudo.' },
  { id: 'mv-side', label: 'Side Control', group: 'Ground Kime', poseKey: 'bjjSideControl', instruction: 'Kunci bahu dan pinggul lawan dengan dada berat.' },
  { id: 'mv-mount', label: 'Mount', group: 'Ground Kime', poseKey: 'bjjMount', instruction: 'Duduk stabil di atas dada lawan dengan lutut rapat.' },
  { id: 'mv-kob', label: 'Knee on Belly', group: 'Ground Kime', poseKey: 'bjjKneeOnBelly', instruction: 'Tekan tulang kering melintang perut untuk poin Kime.' },
  { id: 'mv-armbar', label: 'Armbar Finish', group: 'Ground Kime', poseKey: 'bjjArmbar', instruction: 'Jepit lutut rapat, ibu jari atas, angkat pinggul.' },
  { id: 'mv-rnc', label: 'RNC Finish', group: 'Ground Kime', poseKey: 'bjjRNC', instruction: 'Kunci leher di bawah dagu dari posisi punggung.' },
  { id: 'mv-guil', label: 'Guillotine Finish', group: 'Ground Kime', poseKey: 'bjjGuillotine', instruction: 'Lipat badan dan tekan leher depan lawan.' },
];
