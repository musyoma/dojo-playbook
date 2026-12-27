export type ModuleId = 'learn' | 'train' | 'basics' | 'tools';

export type LearnSubTab = 'kudo' | 'bjj' | 'takedown' | 'history';

export type TrainSubTab = 'challenge' | 'simulation' | 'counter';

export type Discipline = 'kudo' | 'gi' | 'nogi' | 'basics';

export interface PinnedItem {
  id: string;
  title: string;
  category: string;
  discipline: 'kudo' | 'gi' | 'nogi' | 'basics';
  targetTab: 'learn' | 'train' | 'basics';
  learnSubTab?: LearnSubTab;
  trainSubTab?: TrainSubTab;
  sequence: ViewportSequence;
}

export interface PostSessionPayload {
  title: string;
  discipline: 'kudo' | 'gi' | 'nogi';
  techniques: string;
  notes: string;
}

export type BjjMode = 'gi' | 'nogi';

export type CameraPreset =
  | 'front'
  | 'side'
  | 'top'
  | 'cinematic'
  | 'behindTori'
  | 'gripFocus';

export type HandPose =
  | 'fist'
  | 'open_guard'
  | 'gi_grip'
  | 'monkey_grip'
  | 'gable_grip';

export type ViewportMode = 'tatami' | 'handwrap' | 'belt';

export type VisualMode = '3d' | 'youtube' | 'off';

export type DifficultyLevel = 'Pemula' | 'Menengah' | 'Lanjutan';

export type Vec3 = [number, number, number];

export interface CharacterPose {
  rootPos: Vec3;
  rootRot: Vec3;
  torso: Vec3;
  head: Vec3;
  lShoulder: Vec3;
  lElbow: Vec3;
  rShoulder: Vec3;
  rElbow: Vec3;
  lHip: Vec3;
  lKnee: Vec3;
  lAnkle?: Vec3;
  rHip: Vec3;
  rKnee: Vec3;
  rAnkle?: Vec3;
  leftHandPose?: HandPose;
  rightHandPose?: HandPose;
}

export interface ArrowSpec {
  from: Vec3;
  control: Vec3;
  to: Vec3;
  color: string;
  label?: string;
}

export interface ImpactSpec {
  position: Vec3;
  color?: string;
  scale?: number;
}

export type ToriContactZone =
  | 'lFist'
  | 'rFist'
  | 'lElbow'
  | 'rElbow'
  | 'lKnee'
  | 'rKnee'
  | 'lShin'
  | 'rShin'
  | 'lFoot'
  | 'rFoot';

export interface PivotIndicatorSpec {
  position: Vec3;
  angleDeg: number;
  direction?: 'cw' | 'ccw';
  label?: string;
}

export interface CalloutPinSpec {
  position: Vec3;
  text: string;
  tone?: 'amber' | 'blue' | 'red' | 'cyan';
}

export interface PoseScene {
  tori: CharacterPose;
  uke?: CharacterPose;
  arrows?: ArrowSpec[];
  impact?: ImpactSpec;
  pivot?: PivotIndicatorSpec;
  contactZone?: ToriContactZone;
  callouts?: CalloutPinSpec[];
  ghostTrail?: Vec3[];
  focusPoint?: Vec3;
}

export interface SequenceStep {
  title: string;
  instruction: string;
  poseKey: string;
  durationMs?: number;
  subSceneStep?: number;
  phaseShortLabel?: string;
  pivotNote?: string;
  contactNote?: string;
}

export interface ViewportSequence {
  id: string;
  title: string;
  subtitle?: string;
  discipline: Discipline;
  viewportMode: ViewportMode;
  beltMethod?: 'standard' | 'superlock';
  isKihon?: boolean;
  phaseLabels?: string[];
  glbUrl?: string;
  steps: SequenceStep[];
}

export type KihonGroup = 'kick' | 'strike';

export type TakedownCategory = 'judo' | 'wrestling' | 'defense';

export interface TakedownTechnique {
  id: string;
  name: string;
  subtitle: string;
  category: TakedownCategory;
  disciplines: ('kudo' | 'gi' | 'nogi')[];
  defaultDiscipline: 'kudo' | 'gi' | 'nogi';
  kuzushiDirection: string;
  landingControl: string;
  summary: string;
  keyCue: string;
  commonMistakes: [string, string];
  steps: SequenceStep[];
}

export interface KihonTechnique {
  id: string;
  name: string;
  japaneseName?: string;
  group: KihonGroup;
  contactPoint: string;
  targetZone: string;
  pivotAngle: string;
  summary: string;
  steps: SequenceStep[];
  commonMistakes: [string, string];
  keyCue: string;
}

export type KudoCategory =
  | 'Kudo Striking — Boxing & Head Movement'
  | 'Kudo Striking — Dutch Kickboxing'
  | 'Kudo Striking — Kyokushin & Karate Kicks'
  | 'Kudo Striking — Close-Range & Dirty Boxing'
  | 'Kudo Striking — Counter-Striking'
  | 'Kudo Clinch & Judo Throws'
  | 'Kudo Ground 30 Detik & Kime'
  | 'BJJ Chain Takedowns (Gi & No-Gi)';

export interface KudoCombo {
  id: string;
  name: string;
  category: KudoCategory;
  level: DifficultyLevel;
  range: string;
  summary: string;
  steps: SequenceStep[];
  tip: string;
  calloutText?: string;
  disciplineTag?: 'kudo' | 'gi' | 'nogi';
}

export interface MatrixSegment {
  id: string;
  label: string;
  role: 'opener' | 'core' | 'finisher';
  steps: SequenceStep[];
  tipFragment: string;
}

export type BjjNodeCategory =
  | 'Berdiri'
  | 'Guard'
  | 'Pass'
  | 'Kontrol'
  | 'Submission'
  | 'Escape';

export type BjjTransitionType =
  | 'offense'
  | 'pass'
  | 'sweep'
  | 'submission'
  | 'escape';

export interface BjjTransition {
  targetId: string;
  label: string;
  type: BjjTransitionType;
}

export interface BjjNode {
  id: string;
  title: string;
  category: BjjNodeCategory;
  role: 'Top' | 'Bottom' | 'Netral';
  description: string;
  steps: SequenceStep[];
  giGrip: string;
  nogiGrip: string;
  commonMistakes: string[];
  transitions: BjjTransition[];
  nogiEmphasis?: boolean;
}

export interface ScenarioOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface SimulationScenario {
  id: string;
  discipline: 'kudo' | 'gi' | 'nogi';
  difficulty: DifficultyLevel;
  title: string;
  situation: string;
  initialPoseKey: string;
  options: ScenarioOption[];
  biomechanicsExplanation: string;
  counterSteps: SequenceStep[];
}

export interface BasicStep {
  id: string;
  title: string;
  instruction: string;
  poseKey: string;
  tip?: string;
  subSceneStep?: number;
}

export interface BasicGuide {
  id: string;
  group: 'handwrap' | 'belt' | 'ukemi' | 'drills' | 'home';
  title: string;
  subtitle: string;
  viewportMode: ViewportMode;
  beltMethod?: 'standard' | 'superlock';
  durationLabel?: string;
  steps: BasicStep[];
}

export interface HistoryEvent {
  id: string;
  year: string;
  title: string;
  discipline: 'kudo' | 'gi' | 'nogi';
  location: string;
  figure: string;
  description: string;
  significance: string;
  poseKey: string;
}

export interface ComparisonRow {
  aspect: string;
  kudo: string;
  bjjGi: string;
  lutaLivre: string;
}

export interface CustomComboItem {
  id: string;
  name: string;
  steps: SequenceStep[];
  createdAt: number;
}

export interface BjjGamePlan {
  id: string;
  name: string;
  mode: 'gi' | 'nogi' | 'both';
  nodeIds: string[];
  notes: string;
  createdAt: number;
}

export interface CounterOption {
  title: string;
  detail: string;
  steps: SequenceStep[];
}

export interface CounterProblem {
  id: string;
  discipline: 'kudo' | 'gi' | 'nogi';
  problem: string;
  context: string;
  counters: [CounterOption, CounterOption, CounterOption];
}

export interface MatLogEntry {
  id: string;
  date: string;
  discipline: 'kudo' | 'gi' | 'nogi';
  techniques: string;
  notes: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  reading?: string;
  origin: 'jp' | 'pt';
  category: string;
  meaning: string;
  speechLang: 'ja-JP' | 'pt-BR';
}
