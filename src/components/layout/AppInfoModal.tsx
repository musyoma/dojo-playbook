import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { BottomSheet } from '../ui/BottomSheet';
import { DojoLogo } from '../ui/DojoLogo';

interface AppInfoModalProps {
  open: boolean;
  onClose: () => void;
  isStandalone: boolean;
  onOpenInstallGuide: () => void;
}

const BACKUP_KEYS = [
  'dojo-mat-logbook-v1',
  'dojo-daily-challenge-v1',
  'dojo-custom-combos-v1',
  'dojo-bjj-gameplans-v1',
  'dojo-pinned-focus-v1',
  'dojo-basics-checklist',
  'dojo-sim-best-score',
  'dojo-timer-volume-v1',
  'dojo-timer-voice-v1',
  'dojo-voice-accent-v1',
];

export function AppInfoModal({
  open,
  onClose,
  isStandalone,
  onOpenInstallGuide,
}: AppInfoModalProps) {
  const [swReady, setSwReady] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const isSecure =
    typeof window !== 'undefined' &&
    (window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  useEffect(() => {
    if (!open) return;
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => setSwReady(false));
    }
  }, [open]);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 3200);
  };

  const handleExportJson = () => {
    try {
      const data: Record<string, unknown> = {};
      BACKUP_KEYS.forEach((k) => {
        const raw = window.localStorage.getItem(k);
        if (raw !== null) {
          try {
            data[k] = JSON.parse(raw);
          } catch {
            data[k] = raw;
          }
        }
      });
      const payload = {
        app: 'dojo-playbook',
        version: '3.0.0',
        exportedAt: new Date().toISOString(),
        data,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dojo-playbook-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      flash('Backup JSON berhasil diunduh!');
    } catch {
      flash('Gagal mengekspor data backup.');
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { app?: string; data?: Record<string, unknown> };
      if (!parsed.data || typeof parsed.data !== 'object') {
        flash('Format file backup tidak valid.');
        return;
      }
      let restored = 0;
      Object.entries(parsed.data).forEach(([k, v]) => {
        if (BACKUP_KEYS.includes(k)) {
          window.localStorage.setItem(k, JSON.stringify(v));
          restored += 1;
        }
      });
      flash(`${restored} data berhasil dipulihkan! Memuat ulang...`);
      window.setTimeout(() => window.location.reload(), 900);
    } catch {
      flash('Gagal membaca file JSON backup.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Dojo Playbook v3.0.0"
      subtitle="Native Premium Edition — OLED, Mat Mode, Quick Search & Backup"
    >
      <div className="space-y-4 text-xs">
        {/* Brand Banner */}
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#090D16] p-3.5">
          <DojoLogo className="h-12 w-12 shrink-0" />
          <div>
            <p className="font-display text-sm font-bold text-white">
              Native Premium Edition
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              13 Kihon • 54 Kombo Kudo • 16 Takedown • 27 BJJ • Saitama Challenge
            </p>
          </div>
        </div>

        {/* Status PWA */}
        <div className="space-y-2 rounded-2xl border border-white/[0.06] bg-[#090D16] p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Status PWA &amp; Offline
          </p>
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className={`rounded-full px-2.5 py-0.5 font-semibold ${isSecure ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
              {isSecure ? '✓ HTTPS / Aman' : '✗ Butuh HTTPS'}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 font-semibold ${swReady ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
              {swReady ? '✓ Service Worker Aktif' : '… Menyiapkan SW'}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 font-semibold ${isStandalone ? 'bg-blue-500/15 text-blue-300' : 'bg-white/[0.06] text-slate-300'}`}>
              {isStandalone ? '✓ Terpasang (Standalone)' : 'Mode Browser'}
            </span>
          </div>
          {!isStandalone && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInstallGuide();
              }}
              className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-blue-500/20 px-3 py-2 text-[11px] font-bold text-blue-200 ring-1 ring-blue-500/40 transition hover:bg-blue-500/30 active:scale-[0.97]"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Panduan Install di HP / Desktop
            </button>
          )}
        </div>

        {/* Backup & Restore JSON */}
        <div className="space-y-2 rounded-2xl border border-white/[0.06] bg-[#090D16] p-3.5">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Backup &amp; Restore Data (JSON)
          </p>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Cadangkan Logbook, Streak Saitama, Custom Kombo, Game Plan, Pin Fokus, dan progres Dasar ke file JSON.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportJson}
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-200 ring-1 ring-emerald-500/40 transition hover:bg-emerald-500/30 active:scale-[0.97]"
            >
              <Download className="h-3.5 w-3.5" /> Export Data
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] px-3 py-2 text-xs font-bold text-slate-100 ring-1 ring-white/[0.08] transition hover:bg-white/[0.1] active:scale-[0.97]"
            >
              <Upload className="h-3.5 w-3.5" /> Import Data
            </button>
          </div>
          {statusMsg && (
            <p className="flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200">
              <Check className="h-3.5 w-3.5 shrink-0" /> {statusMsg}
            </p>
          )}
        </div>

        {/* Highlight Changelog v3.0.0 */}
        <div className="space-y-1.5 rounded-2xl border border-white/[0.06] bg-[#090D16] p-3.5">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Yang Baru di v3.0.0
          </p>
          <ul className="list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-slate-300">
            <li>Arsitektur <strong>4 Tab Native</strong> (Belajar, Latihan, Dasar, Tools full-screen) + Floating Bottom Bar.</li>
            <li>Estetika <strong>OLED `#05070B`</strong>, tipografi `tabular-nums`, dan <strong>Bottom Sheet</strong> kamera &amp; filter.</li>
            <li><strong>Quick Search (`Ctrl+K`)</strong>, <strong>Pin Fokus Minggu Ini</strong> (maks. 5), <strong>Drill di Timer</strong> &amp; <strong>Mat Mode</strong>.</li>
            <li>Redesign logo emblem minimalis + audit ulang seluruh referensi YouTube yang sopan &amp; tertutup.</li>
          </ul>
        </div>
      </div>
    </BottomSheet>
  );
}
