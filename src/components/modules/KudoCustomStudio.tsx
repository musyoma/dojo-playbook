import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Pencil,
  Play,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  CustomComboItem,
  SequenceStep,
  ViewportSequence,
} from '../../types/dojo';
import {
  CUSTOM_MOVE_PALETTE,
  PALETTE_GROUPS,
  type PaletteMove,
} from '../../data/customPalette';

interface KudoCustomStudioProps {
  customCombos: CustomComboItem[];
  onSaveCombos: (next: CustomComboItem[]) => void;
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
}

export function KudoCustomStudio({
  customCombos,
  onSaveCombos,
  onLoadSequence,
}: KudoCustomStudioProps) {
  const [name, setName] = useState('');
  const [draftSteps, setDraftSteps] = useState<SequenceStep[]>([
    { title: 'Jab', instruction: 'Pukulan lurus cepat tangan depan menutup visor lawan.', poseKey: 'jab', durationMs: 1300 },
    { title: 'Cross', instruction: 'Putar pinggul penuh dan kirim straight kanan ke wajah.', poseKey: 'cross', durationMs: 1350 },
    { title: 'Rear Low Kick', instruction: 'Pivot 90° dan tebas paha luar dengan tulang kering.', poseKey: 'lowKick', durationMs: 1450 },
  ]);
  const [activeGroup, setActiveGroup] = useState<PaletteMove['group']>('Punches');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [shareText, setShareText] = useState('');
  const [showShareBox, setShowShareBox] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 2400);
  };

  const addMove = (mv: PaletteMove) => {
    if (draftSteps.length >= 8) {
      flashStatus('Maksimal 8 langkah per kombo.');
      return;
    }
    setDraftSteps((prev) => [
      ...prev,
      {
        title: mv.label,
        instruction: mv.instruction,
        poseKey: mv.poseKey,
        durationMs: mv.durationMs ?? 1350,
      },
    ]);
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    setDraftSteps((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const removeStep = (idx: number) => {
    setDraftSteps((prev) => prev.filter((_, i) => i !== idx));
  };

  const previewDraft = () => {
    if (draftSteps.length < 2) {
      flashStatus('Tambahkan minimal 2 langkah untuk diputar.');
      return;
    }
    onLoadSequence(
      {
        id: `custom-draft-${Date.now()}`,
        title: name.trim() || draftSteps.map((s) => s.title).join(' – '),
        subtitle: 'Custom Kombo Studio',
        discipline: 'kudo',
        viewportMode: 'tatami',
        steps: draftSteps,
      },
      true
    );
  };

  const saveDraft = () => {
    if (draftSteps.length < 2) {
      flashStatus('Minimal 2 langkah gerakan untuk disimpan.');
      return;
    }
    const finalName =
      name.trim() || draftSteps.map((s) => s.title).slice(0, 4).join('–');

    if (editingId) {
      const updated = customCombos.map((c) =>
        c.id === editingId ? { ...c, name: finalName, steps: draftSteps } : c
      );
      onSaveCombos(updated);
      setEditingId(null);
      flashStatus(`Kombo "${finalName}" diperbarui!`);
    } else {
      const newItem: CustomComboItem = {
        id: `cust-${Date.now()}`,
        name: finalName,
        steps: draftSteps,
        createdAt: Date.now(),
      };
      onSaveCombos([newItem, ...customCombos]);
      flashStatus(`Kombo "${finalName}" tersimpan & masuk Shadowboxing!`);
    }
    setName('');
  };

  const handleEdit = (item: CustomComboItem) => {
    setEditingId(item.id);
    setName(item.name);
    setDraftSteps(item.steps);
    flashStatus(`Mode edit: ${item.name}`);
  };

  const handleDelete = (id: string) => {
    onSaveCombos(customCombos.filter((c) => c.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleExport = async () => {
    const json = JSON.stringify(
      { type: 'dojo-playbook-combos', version: 1, items: customCombos },
      null,
      2
    );
    setShareText(json);
    setShowShareBox(true);
    try {
      await navigator.clipboard.writeText(json);
      flashStatus('Kode JSON kombo disalin ke clipboard!');
    } catch {
      flashStatus('Silakan salin kode JSON dari kotak di bawah.');
    }
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(shareText) as {
        items?: CustomComboItem[];
      };
      if (!Array.isArray(parsed.items) || parsed.items.length === 0) {
        flashStatus('Format kode JSON tidak valid.');
        return;
      }
      const validItems: CustomComboItem[] = parsed.items
        .filter((i) => i && typeof i.name === 'string' && Array.isArray(i.steps) && i.steps.length >= 2)
        .map((i, idx) => ({
          id: `imp-${Date.now()}-${idx}`,
          name: i.name,
          steps: i.steps.slice(0, 8),
          createdAt: Date.now(),
        }));
      if (validItems.length === 0) {
        flashStatus('Tidak ada kombo valid yang ditemukan.');
        return;
      }
      onSaveCombos([...validItems, ...customCombos]);
      setShareText('');
      setShowShareBox(false);
      flashStatus(`${validItems.length} kombo berhasil di-import!`);
    } catch {
      flashStatus('Gagal membaca JSON. Pastikan kode lengkap.');
    }
  };

  return (
    <div className="space-y-3">
      {/* Status Toast */}
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200">
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Composer Card */}
      <div className="glass-card space-y-3 rounded-2xl p-3.5">
        <div>
          <h2 className="font-display text-sm font-bold text-white sm:text-base">
            Custom Kombo Studio (2–8 Langkah)
          </h2>
          <p className="text-[11px] text-slate-400">
            Rangkai kombo sendiri, putar di 3D, simpan ke localStorage, dan pakai di Shadowboxing.
          </p>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama kombo (mis. Counter Low Kick Favoritku)"
          className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-red-500/60 focus:outline-none sm:text-sm"
        />

        {/* Draft Steps List */}
        <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold tracking-wider text-slate-400 uppercase">
              Urutan Gerakan ({draftSteps.length}/8)
            </span>
            {draftSteps.length > 0 && (
              <button
                type="button"
                onClick={() => setDraftSteps([])}
                className="text-red-400 hover:text-red-300"
              >
                Kosongkan
              </button>
            )}
          </div>
          {draftSteps.length === 0 ? (
            <p className="py-2 text-center text-xs text-slate-500">
              Pilih gerakan dari palet di bawah (minimal 2 langkah).
            </p>
          ) : (
            <div className="space-y-1">
              {draftSteps.map((st, idx) => (
                <div
                  key={`${st.poseKey}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500/20 font-mono text-[10px] font-bold text-red-300">
                      {idx + 1}
                    </span>
                    <span className="truncate text-xs font-semibold text-white">
                      {st.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => moveStep(idx, -1)}
                      disabled={idx === 0}
                      className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
                      aria-label="Naikkan urutan"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveStep(idx, 1)}
                      disabled={idx === draftSteps.length - 1}
                      className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
                      aria-label="Turunkan urutan"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStep(idx)}
                      className="rounded p-1 text-red-400 hover:bg-red-500/20"
                      aria-label="Hapus langkah"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Palette */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {PALETTE_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setActiveGroup(g)}
                className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                  activeGroup === g
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-800/80 text-slate-400 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CUSTOM_MOVE_PALETTE.filter((m) => m.group === activeGroup).map((mv) => (
              <button
                key={mv.id}
                type="button"
                onClick={() => addMove(mv)}
                className="flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-red-500/50 hover:bg-red-500/15"
              >
                <Plus className="h-3 w-3 text-red-400" />
                {mv.label}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={previewDraft}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-500 py-2 text-xs font-bold text-white transition hover:bg-red-400"
          >
            <Play className="h-3.5 w-3.5" /> Putar di 3D
          </button>
          <button
            type="button"
            onClick={saveDraft}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-500 py-2 text-xs font-bold text-white transition hover:bg-blue-400"
          >
            <Save className="h-3.5 w-3.5" /> {editingId ? 'Update' : 'Simpan Kombo'}
          </button>
        </div>
      </div>

      {/* Saved List + Export/Import */}
      <div className="glass-card space-y-2.5 rounded-2xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-white">
            Kombo Tersimpan ({customCombos.length})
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
              placeholder='Tempel kode JSON "dojo-playbook-combos" di sini...'
              className="w-full rounded-lg border border-slate-800 bg-slate-900 p-2 font-mono text-[10px] text-slate-200 focus:border-amber-500/60 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleImport}
                className="flex-1 rounded-lg bg-amber-500 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                Import Kode JSON
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(shareText);
                    flashStatus('Disalin ke clipboard!');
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

        {customCombos.length === 0 ? (
          <p className="py-2 text-center text-xs text-slate-500">
            Belum ada kombo buatan sendiri. Buat di atas agar otomatis masuk juga ke Shadowboxing!
          </p>
        ) : (
          <div className="space-y-2">
            {customCombos.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {item.name}
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    {item.steps.map((s) => s.title).join(' → ')}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onLoadSequence(
                        {
                          id: `custom-${item.id}`,
                          title: item.name,
                          subtitle: 'Custom Kombo',
                          discipline: 'kudo',
                          viewportMode: 'tatami',
                          steps: item.steps,
                        },
                        true
                      )
                    }
                    className="rounded-lg bg-red-500/20 p-1.5 text-red-300 hover:bg-red-500/30"
                    title="Putar di 3D"
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                    title="Edit"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg bg-slate-800 p-1.5 text-red-400 hover:bg-red-500/20"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
