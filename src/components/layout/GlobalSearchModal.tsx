import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookA,
  BookOpen,
  Crosshair,
  Flame,
  GitBranch,
  HelpCircle,
  Search,
  Swords,
  X,
} from 'lucide-react';
import type { LearnSubTab, ModuleId, TrainSubTab, ViewportSequence } from '../../types/dojo';
import { KIHON_TECHNIQUES, kihonToSequence } from '../../data/kihon';
import { KUDO_COMBOS } from '../../data/kudoCombos';
import { TAKEDOWN_TECHNIQUES, takedownToSequence } from '../../data/takedowns';
import { BJJ_NODES } from '../../data/bjjFlowchart';
import { BASIC_GUIDES } from '../../data/basics';
import { COUNTER_PROBLEMS } from '../../data/counterFinder';
import { GLOSSARY_TERMS } from '../../data/glossary';

export interface SearchResultAction {
  id: string;
  title: string;
  subtitle: string;
  group: string;
  badgeColor: string;
  targetModule: ModuleId;
  learnSubTab?: LearnSubTab;
  trainSubTab?: TrainSubTab;
  sequence?: ViewportSequence;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectResult: (item: SearchResultAction) => void;
}

export function GlobalSearchModal({
  open,
  onClose,
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const allItems = useMemo<SearchResultAction[]>(() => {
    const out: SearchResultAction[] = [];

    KIHON_TECHNIQUES.forEach((t) => {
      out.push({
        id: `s-kihon-${t.id}`,
        title: t.name,
        subtitle: `Kihon • Pivot ${t.pivotAngle} • ${t.targetZone}`,
        group: 'Kudo Kihon',
        badgeColor: 'text-amber-300 bg-amber-500/15',
        targetModule: 'learn',
        learnSubTab: 'kudo',
        sequence: kihonToSequence(t),
      });
    });

    KUDO_COMBOS.forEach((c) => {
      out.push({
        id: `s-combo-${c.id}`,
        title: c.name,
        subtitle: `${c.level} • ${c.range}`,
        group: 'Kombo Kudo',
        badgeColor: 'text-red-300 bg-red-500/15',
        targetModule: 'learn',
        learnSubTab: 'kudo',
        sequence: {
          id: `combo-${c.id}`,
          title: c.name,
          subtitle: c.category,
          discipline: c.disciplineTag ?? 'kudo',
          viewportMode: 'tatami',
          steps: c.steps,
        },
      });
    });

    TAKEDOWN_TECHNIQUES.forEach((td) => {
      out.push({
        id: `s-td-${td.id}`,
        title: td.name,
        subtitle: `${td.subtitle} • Mendarat: ${td.landingControl}`,
        group: 'Takedown',
        badgeColor: 'text-cyan-300 bg-cyan-500/15',
        targetModule: 'learn',
        learnSubTab: 'takedown',
        sequence: takedownToSequence(td),
      });
    });

    BJJ_NODES.forEach((n) => {
      out.push({
        id: `s-bjj-${n.id}`,
        title: n.title,
        subtitle: `BJJ ${n.category} • ${n.role}`,
        group: 'BJJ Flowchart',
        badgeColor: n.nogiEmphasis
          ? 'text-amber-300 bg-amber-500/15'
          : 'text-blue-300 bg-blue-500/15',
        targetModule: 'learn',
        learnSubTab: 'bjj',
        sequence: {
          id: `bjj-${n.id}`,
          title: n.title,
          subtitle: n.category,
          discipline: n.nogiEmphasis ? 'nogi' : 'gi',
          viewportMode: 'tatami',
          steps: n.steps,
        },
      });
    });

    BASIC_GUIDES.forEach((g) => {
      out.push({
        id: `s-basic-${g.id}`,
        title: g.title,
        subtitle: g.subtitle,
        group: 'Dasar',
        badgeColor: 'text-cyan-300 bg-cyan-500/15',
        targetModule: 'basics',
        sequence: {
          id: `basic-${g.id}`,
          title: g.title,
          subtitle: g.subtitle,
          discipline: 'basics',
          viewportMode: g.viewportMode,
          beltMethod: g.beltMethod,
          steps: g.steps.map((s) => ({
            title: s.title,
            instruction: s.instruction,
            poseKey: s.poseKey,
            subSceneStep: s.subSceneStep,
            durationMs: 2000,
          })),
        },
      });
    });

    COUNTER_PROBLEMS.forEach((p) => {
      out.push({
        id: `s-cf-${p.id}`,
        title: p.problem,
        subtitle: p.context,
        group: 'Counter Finder',
        badgeColor: 'text-red-300 bg-red-500/15',
        targetModule: 'train',
        trainSubTab: 'counter',
        sequence: {
          id: `cf-${p.id}-0`,
          title: `${p.problem} → ${p.counters[0].title}`,
          discipline: p.discipline,
          viewportMode: 'tatami',
          steps: p.counters[0].steps,
        },
      });
    });

    GLOSSARY_TERMS.forEach((g) => {
      out.push({
        id: `s-gl-${g.id}`,
        title: g.term,
        subtitle: g.meaning,
        group: 'Kamus',
        badgeColor: 'text-emerald-300 bg-emerald-500/15',
        targetModule: 'tools',
      });
    });

    return out;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.slice(0, 14);
    }
    return allItems
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.subtitle.toLowerCase().includes(q) ||
          it.group.toLowerCase().includes(q)
      )
      .slice(0, 24);
  }, [query, allItems]);

  if (!open) return null;

  const groupIcon = (group: string) => {
    if (group === 'Kudo Kihon') return Crosshair;
    if (group === 'Kombo Kudo') return Flame;
    if (group === 'Takedown') return Swords;
    if (group === 'BJJ Flowchart') return GitBranch;
    if (group === 'Dasar') return BookOpen;
    if (group === 'Counter Finder') return HelpCircle;
    return BookA;
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 p-3 pt-[8vh] backdrop-blur-sm sm:p-6 sm:pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat seluruh teknik Dojo Playbook"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[78vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0F141F] shadow-2xl shadow-black/90"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari teknik (mis. Osoto, Loop Choke, Armbar, Jab, Kimura, Push-Up)..."
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <kbd className="hidden rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="dojo-scroll flex-1 space-y-1 overflow-y-auto p-2">
          {filtered.map((item) => {
            const Icon = groupIcon(item.group);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectResult(item);
                  onClose();
                }}
                className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-[#182032] active:scale-[0.99]"
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.badgeColor}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white sm:text-sm">
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {item.subtitle}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-white/[0.05] px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                  {item.group}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-10 text-center text-xs text-slate-400">
              Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2 text-[10px] text-slate-500">
          <span>Menjangkau Kihon, Kombo, Takedown, BJJ, Dasar, Counter &amp; Kamus</span>
          <span className="font-mono tabular-nums">{filtered.length} hasil</span>
        </div>
      </div>
    </div>
  );
}
