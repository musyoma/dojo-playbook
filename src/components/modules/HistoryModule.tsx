import { useMemo, useState } from 'react';
import { MapPin, Play, User } from 'lucide-react';
import type { HistoryEvent, ViewportSequence } from '../../types/dojo';
import { COMPARISON_ROWS, HISTORY_EVENTS } from '../../data/history';

interface HistoryModuleProps {
  activeSequenceId: string;
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
}

type HistoryFilter = 'all' | 'kudo' | 'gi' | 'nogi';

export function HistoryModule({
  activeSequenceId,
  onLoadSequence,
}: HistoryModuleProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const events = useMemo(
    () =>
      HISTORY_EVENTS.filter((e) =>
        filter === 'all' ? true : e.discipline === filter
      ),
    [filter]
  );

  const previewEvent = (ev: HistoryEvent) => {
    onLoadSequence(
      {
        id: `hist-${ev.id}`,
        title: `${ev.year} — ${ev.title}`,
        subtitle: ev.figure,
        discipline: ev.discipline,
        viewportMode: 'tatami',
        steps: [
          {
            title: ev.title,
            instruction: ev.significance,
            poseKey: ev.poseKey,
          },
        ],
      },
      false
    );
  };

  const badgeStyle = (d: HistoryEvent['discipline']) =>
    d === 'kudo'
      ? { label: 'Kudo', dot: 'bg-red-500', pill: 'bg-red-500/20 text-red-300' }
      : d === 'gi'
        ? { label: 'BJJ Gi', dot: 'bg-blue-500', pill: 'bg-blue-500/20 text-blue-300' }
        : {
            label: 'Luta Livre / No-Gi',
            dot: 'bg-amber-500',
            pill: 'bg-amber-500/20 text-amber-300',
          };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-lg font-bold text-white sm:text-xl">
          Sejarah, Lineage &amp; Filosofi
        </h1>
        <p className="text-xs text-slate-400">
          Klik tonggak sejarah untuk menampilkan pose ikoniknya di viewport 3D
        </p>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'all', label: 'Semua' },
            { id: 'kudo', label: 'Kudo (Daido Juku)' },
            { id: 'gi', label: 'BJJ Gi' },
            { id: 'nogi', label: 'Luta Livre / No-Gi' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              filter === f.id
                ? 'bg-slate-200 text-slate-950'
                : 'bg-slate-800/80 text-slate-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="relative space-y-3 pl-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-[2px] before:bg-slate-800">
        {events.map((ev) => {
          const b = badgeStyle(ev.discipline);
          const selected = activeSequenceId === `hist-${ev.id}`;
          return (
            <div key={ev.id} className="relative">
              <span
                className={`absolute top-4 -left-5 h-3.5 w-3.5 rounded-full border-2 border-[#0b1120] ${b.dot} ${
                  selected ? 'ring-4 ring-white/20' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => previewEvent(ev)}
                className={`glass-card w-full rounded-2xl p-3.5 text-left transition ${
                  selected
                    ? 'border-slate-500 bg-slate-900/90 ring-1 ring-slate-500/40'
                    : 'hover:bg-slate-900/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-white">
                        {ev.year}
                      </span>
                      <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${b.pill}`}>
                        {b.label}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-white">
                      {ev.title}
                    </h3>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                    <Play className="h-3 w-3" />
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3" /> {ev.figure}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {ev.location}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {ev.description}
                </p>
                <p className="mt-2 rounded-lg bg-slate-950/70 px-2.5 py-1.5 text-[11px] text-slate-200">
                  <strong className="text-white">Dampak:</strong> {ev.significance}
                </p>
              </button>
            </div>
          );
        })}
      </div>

      {/* Comparison Table */}
      <div className="space-y-2">
        <h2 className="font-display text-base font-bold text-white">
          Perbandingan Filosofi &amp; Aturan
        </h2>
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="dojo-scroll overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/70">
                  <th className="px-3 py-2.5 font-bold text-slate-300">Aspek</th>
                  <th className="px-3 py-2.5 font-bold text-red-300">Kudo (Daido Juku)</th>
                  <th className="px-3 py-2.5 font-bold text-blue-300">BJJ (Gi)</th>
                  <th className="px-3 py-2.5 font-bold text-amber-300">Luta Livre / No-Gi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.aspect} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 font-semibold text-white">
                      {row.aspect}
                    </td>
                    <td className="px-3 py-2.5 text-slate-300">{row.kudo}</td>
                    <td className="px-3 py-2.5 text-slate-300">{row.bjjGi}</td>
                    <td className="px-3 py-2.5 text-slate-300">{row.lutaLivre}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
