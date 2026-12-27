import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Play,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BjjGamePlan,
  BjjMode,
  SequenceStep,
  ViewportSequence,
} from '../../types/dojo';
import { BJJ_NODES, getBjjNode } from '../../data/bjjFlowchart';
import { getTakedownById, TAKEDOWN_TECHNIQUES } from '../../data/takedowns';
import { useLocalStorage } from '../../hooks/useLocalStorage';

interface BjjGamePlanStudioProps {
  bjjMode: BjjMode;
  onChangeBjjMode: (mode: BjjMode) => void;
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
}

const TAKEDOWN_PREFIX = 'td:';

function resolvePlanItemLabel(id: string): string {
  if (id.startsWith(TAKEDOWN_PREFIX)) {
    const tech = getTakedownById(id.slice(TAKEDOWN_PREFIX.length));
    return tech ? tech.name : id;
  }
  return getBjjNode(id).title.split(' (')[0];
}

function resolvePlanItemSteps(id: string): SequenceStep[] {
  if (id.startsWith(TAKEDOWN_PREFIX)) {
    const tech = getTakedownById(id.slice(TAKEDOWN_PREFIX.length));
    if (tech) {
      // Ambil fase Kuzushi, Tsukuri, dan Kake agar bantingan + arah keseimbangan + mendarat terasa lengkap
      return tech.steps.slice(1).map((st) => ({
        title: `${tech.name} • ${st.phaseShortLabel ?? st.title}`,
        instruction: st.instruction,
        poseKey: st.poseKey,
        durationMs: 1550,
      }));
    }
  }
  const n = getBjjNode(id);
  const keyStep = n.steps[n.steps.length - 1] ?? n.steps[0];
  return [
    {
      title: n.title.split(' (')[0],
      instruction: keyStep.instruction,
      poseKey: keyStep.poseKey,
      durationMs: 1800,
    },
  ];
}

const DEFAULT_PLANS: BjjGamePlan[] = [
  {
    id: 'gp-starter-osoto',
    name: 'Rute Gi/Kudo: Osoto Gari → Side Control → Mount → Armbar',
    mode: 'gi',
    nodeIds: ['td:td-osoto-gari', 'side-control', 'mount', 'armbar'],
    notes: 'Mulai dengan Kuzushi ke tumit belakang sebelum menyapu Osoto Gari, langsung tekan Side Control.',
    createdAt: 2,
  },
  {
    id: 'gp-starter-mount',
    name: 'Rute Klasik: Takedown → Mount → Armbar',
    mode: 'both',
    nodeIds: ['standing', 'knee-cut-pass', 'side-control', 'mount', 'armbar'],
    notes: 'Rute fundamental aman untuk Gi & No-Gi. Pastikan selalu rebut underhook saat Knee Cut.',
    createdAt: 1,
  },
];

export function BjjGamePlanStudio({
  bjjMode,
  onChangeBjjMode,
  onLoadSequence,
}: BjjGamePlanStudioProps) {
  const [plans, setPlans] = useLocalStorage<BjjGamePlan[]>(
    'dojo-bjj-gameplans-v1',
    DEFAULT_PLANS
  );
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'gi' | 'nogi' | 'both'>('both');
  const [notes, setNotes] = useState('');
  const [draftNodeIds, setDraftNodeIds] = useState<string[]>([
    'td:td-double-leg',
    'side-control',
    'mount',
    'armbar',
  ]);
  const [pickNodeId, setPickNodeId] = useState<string>('td:td-osoto-gari');
  const [shareText, setShareText] = useState('');
  const [showShareBox, setShowShareBox] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 2400);
  };

  const addNode = () => {
    if (draftNodeIds.length >= 8) {
      flash('Maksimal 8 posisi dalam 1 alur Game Plan.');
      return;
    }
    setDraftNodeIds((prev) => [...prev, pickNodeId]);
  };

  const moveNode = (idx: number, dir: -1 | 1) => {
    setDraftNodeIds((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const playNodeIds = (title: string, nodeIds: string[], planMode: 'gi' | 'nogi' | 'both') => {
    const disc: BjjMode = planMode === 'both' ? bjjMode : planMode;
    if (planMode !== 'both') onChangeBjjMode(planMode);

    const steps: SequenceStep[] = [];
    nodeIds.forEach((nid) => {
      steps.push(...resolvePlanItemSteps(nid));
    });

    onLoadSequence(
      {
        id: `gp-${title}-${Date.now()}`,
        title,
        subtitle: `Game Plan • ${planMode === 'both' ? 'Gi & No-Gi' : planMode === 'gi' ? 'BJJ Gi' : 'No-Gi'}`,
        discipline: disc,
        viewportMode: 'tatami',
        steps,
      },
      true
    );
  };

  const savePlan = () => {
    if (draftNodeIds.length < 2) {
      flash('Pilih minimal 2 posisi dalam alur Game Plan.');
      return;
    }
    const finalName =
      name.trim() ||
      draftNodeIds
        .slice(0, 3)
        .map((id) => resolvePlanItemLabel(id))
        .join(' → ');
    const newPlan: BjjGamePlan = {
      id: `gp-${Date.now()}`,
      name: finalName,
      mode,
      nodeIds: draftNodeIds,
      notes: notes.trim(),
      createdAt: Date.now(),
    };
    setPlans((prev) => [newPlan, ...prev]);
    setName('');
    setNotes('');
    flash(`Game Plan "${finalName}" tersimpan!`);
  };

  const handleExport = async () => {
    const json = JSON.stringify(
      { type: 'dojo-playbook-gameplans', version: 1, items: plans },
      null,
      2
    );
    setShareText(json);
    setShowShareBox(true);
    try {
      await navigator.clipboard.writeText(json);
      flash('Kode JSON Game Plan disalin ke clipboard!');
    } catch {
      flash('Silakan salin kode JSON dari kotak di bawah.');
    }
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(shareText) as { items?: BjjGamePlan[] };
      if (!Array.isArray(parsed.items) || parsed.items.length === 0) {
        flash('Format JSON tidak valid.');
        return;
      }
      const valid: BjjGamePlan[] = parsed.items
        .filter((p) => p && typeof p.name === 'string' && Array.isArray(p.nodeIds) && p.nodeIds.length >= 2)
        .map((p, idx) => ({
          id: `gp-imp-${Date.now()}-${idx}`,
          name: p.name,
          mode: p.mode === 'gi' || p.mode === 'nogi' ? p.mode : 'both',
          nodeIds: p.nodeIds.slice(0, 8),
          notes: p.notes ?? '',
          createdAt: Date.now(),
        }));
      setPlans((prev) => [...valid, ...prev]);
      setShareText('');
      setShowShareBox(false);
      flash(`${valid.length} Game Plan berhasil di-import!`);
    } catch {
      flash('Gagal membaca JSON Game Plan.');
    }
  };

  return (
    <div className="space-y-3">
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200">
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Builder */}
      <div className="glass-card space-y-3 rounded-2xl p-3.5">
        <div>
          <h2 className="font-display text-sm font-bold text-white sm:text-base">
            Game Plan Saya (BJJ Gi / No-Gi)
          </h2>
          <p className="text-[11px] text-slate-400">
            Susun rute pertarungan berurutan, tambah catatan pribadi, dan putar seluruh alurnya di 3D.
          </p>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama Game Plan (mis. Rencana Turnamen Sabuk Putih)"
          className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500/60 focus:outline-none sm:text-sm"
        />

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'gi', label: 'Khusus Gi' },
              { id: 'nogi', label: 'Khusus No-Gi' },
              { id: 'both', label: 'Gi & No-Gi' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                mode === m.id
                  ? m.id === 'nogi'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-blue-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Add node picker */}
        <div className="flex gap-2">
          <select
            value={pickNodeId}
            onChange={(e) => setPickNodeId(e.target.value)}
            aria-label="Pilih takedown atau posisi BJJ"
            className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
          >
            <optgroup label={`Takedown & Bantingan (${TAKEDOWN_TECHNIQUES.length})`}>
              {TAKEDOWN_TECHNIQUES.map((t) => (
                <option key={t.id} value={`${TAKEDOWN_PREFIX}${t.id}`}>
                  [{t.category === 'judo' ? 'Judo' : t.category === 'wrestling' ? 'Wrestling' : 'Defense'}] {t.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Posisi & Submission BJJ">
              {BJJ_NODES.map((n) => (
                <option key={n.id} value={n.id}>
                  [{n.category}] {n.title}
                </option>
              ))}
            </optgroup>
          </select>
          <button
            type="button"
            onClick={addNode}
            className="flex shrink-0 items-center gap-1 rounded-xl bg-blue-500/25 px-3 py-2 text-xs font-bold text-blue-200 ring-1 ring-blue-500/40 hover:bg-blue-500/35"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah
          </button>
        </div>

        {/* Ordered Route */}
        <div className="space-y-1 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
          <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Urutan Alur ({draftNodeIds.length}/8)
          </p>
          {draftNodeIds.map((nid, idx) => {
            const isTd = nid.startsWith(TAKEDOWN_PREFIX);
            const label = resolvePlanItemLabel(nid);
            return (
              <div
                key={`${nid}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                      isTd
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-blue-500/20 text-blue-300'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="truncate text-xs font-semibold text-white">
                    {label}
                  </span>
                  {isTd && (
                    <span className="shrink-0 rounded bg-amber-500/15 px-1 text-[9px] font-bold text-amber-300">
                      TD
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveNode(idx, -1)}
                    disabled={idx === 0}
                    className="rounded p-1 text-slate-400 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveNode(idx, 1)}
                    disabled={idx === draftNodeIds.length - 1}
                    className="rounded p-1 text-slate-400 hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftNodeIds((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded p-1 text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="Catatan pribadi (mis. target grip kerah dalam sebelum masuk guard)..."
          className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500/60 focus:outline-none"
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              playNodeIds(
                name.trim() || 'Preview Game Plan',
                draftNodeIds,
                mode
              )
            }
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            <Play className="h-3.5 w-3.5" /> Putar Alur di 3D
          </button>
          <button
            type="button"
            onClick={savePlan}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-500 py-2 text-xs font-bold text-white hover:bg-blue-400"
          >
            <Save className="h-3.5 w-3.5" /> Simpan Plan
          </button>
        </div>
      </div>

      {/* Saved Plans */}
      <div className="glass-card space-y-2.5 rounded-2xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-white">
            Game Plan Tersimpan ({plans.length})
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
            >
              <Download className="h-3 w-3" /> Export
            </button>
            <button
              type="button"
              onClick={() => setShowShareBox((v) => !v)}
              className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-slate-700"
            >
              <Upload className="h-3 w-3" /> Import
            </button>
          </div>
        </div>

        {showShareBox && (
          <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-950/80 p-2.5">
            <textarea
              value={shareText}
              onChange={(e) => setShareText(e.target.value)}
              rows={4}
              placeholder='Tempel kode JSON "dojo-playbook-gameplans" di sini...'
              className="w-full rounded-lg border border-slate-800 bg-slate-900 p-2 font-mono text-[10px] text-slate-200"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleImport}
                className="flex-1 rounded-lg bg-amber-500 py-1.5 text-xs font-bold text-slate-950"
              >
                Import Game Plan
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(shareText);
                    flash('Disalin ke clipboard!');
                  } catch {
                    // ignore
                  }
                }}
                className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200"
              >
                <Copy className="h-3 w-3" /> Salin
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {plans.map((p) => (
            <div
              key={p.id}
              className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      p.mode === 'gi'
                        ? 'bg-blue-500/20 text-blue-300'
                        : p.mode === 'nogi'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-cyan-500/20 text-cyan-300'
                    }`}
                  >
                    {p.mode === 'both' ? 'Gi & No-Gi' : p.mode}
                  </span>
                  <p className="mt-1 text-xs font-bold text-white">{p.name}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => playNodeIds(p.name, p.nodeIds, p.mode)}
                    className="rounded-lg bg-blue-500/20 p-1.5 text-blue-200 hover:bg-blue-500/30"
                    title="Putar alur di 3D"
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlans((prev) => prev.filter((x) => x.id !== p.id))}
                    className="rounded-lg bg-slate-800 p-1.5 text-red-400 hover:bg-red-500/20"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-slate-300">
                {p.nodeIds.map((id) => resolvePlanItemLabel(id)).join(' → ')}
              </p>
              {p.notes && (
                <p className="rounded-lg bg-slate-900/80 px-2 py-1 text-[11px] italic text-slate-400">
                  {p.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
