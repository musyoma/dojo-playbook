import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Monitor,
  MoreVertical,
  Share,
  Smartphone,
  X,
} from 'lucide-react';

interface PwaInstallModalProps {
  hasNativePrompt: boolean;
  isStandalone: boolean;
  modalOpen: boolean;
  onCloseModal: () => void;
  onOpenModal: () => void;
  onTriggerNativeInstall: () => Promise<void>;
}

type Platform = 'ios' | 'android' | 'desktop';

function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
}

const DISMISS_KEY = 'dojo-pwa-banner-dismissed-v1';

export function PwaInstallModal({
  hasNativePrompt,
  isStandalone,
  modalOpen,
  onCloseModal,
  onOpenModal,
  onTriggerNativeInstall,
}: PwaInstallModalProps) {
  const [platform] = useState<Platform>(() => detectPlatform());
  const [guideTab, setGuideTab] = useState<Platform>(() => detectPlatform());
  const [showBanner, setShowBanner] = useState(false);
  const [swReady, setSwReady] = useState(false);
  const isSecure =
    typeof window !== 'undefined' &&
    (window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => setSwReady(false));
    }
  }, []);

  useEffect(() => {
    if (isStandalone) return;
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      dismissed = false;
    }
    if (dismissed) return;

    const timer = window.setTimeout(() => setShowBanner(true), 2500);
    return () => window.clearTimeout(timer);
  }, [isStandalone]);

  const dismissBanner = () => {
    setShowBanner(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  if (isStandalone && !modalOpen) return null;

  return (
    <>
      {/* Pop-up Banner Bawah Non-Intrusif */}
      {showBanner && !modalOpen && !isStandalone && (
        <div
          role="dialog"
          aria-label="Promosi install aplikasi Dojo Playbook"
          className="fixed right-3 bottom-20 left-3 z-50 mx-auto max-w-md rounded-2xl border border-blue-500/40 bg-[#0b1224]/95 p-3 shadow-2xl shadow-black/60 backdrop-blur-xl lg:bottom-5 lg:left-auto lg:right-5"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500/30 via-blue-500/30 to-amber-500/30 ring-1 ring-slate-600/60">
              <Download className="h-5 w-5 text-blue-300" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-xs font-bold text-white sm:text-sm">
                Pasang Dojo Playbook di {platform === 'desktop' ? 'Komputer' : 'HP'}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                Akses lebih cepat seperti aplikasi asli &amp; bisa dipakai offline di pinggir matras.
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    if (hasNativePrompt) {
                      await onTriggerNativeInstall();
                      dismissBanner();
                    } else {
                      setShowBanner(false);
                      onOpenModal();
                    }
                  }}
                  className="rounded-lg bg-blue-500 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-blue-400"
                >
                  {hasNativePrompt ? 'Install Sekarang' : 'Cara Install'}
                </button>
                <button
                  type="button"
                  onClick={dismissBanner}
                  className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:bg-slate-700"
                >
                  Nanti
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Tutup banner install"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal Panduan Install Visual */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Install Dojo Playbook PWA"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={onCloseModal}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-700/80 bg-[#0d1527] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-white sm:text-lg">
                  Install Dojo Playbook (PWA)
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Jadikan aplikasi layar utama tanpa lewat Play Store / App Store
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="Tutup panduan install"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {hasNativePrompt && (
              <button
                type="button"
                onClick={async () => {
                  await onTriggerNativeInstall();
                  onCloseModal();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-500 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-400"
              >
                <Download className="h-4 w-4" />
                Install Otomatis 1-Klik
              </button>
            )}

            {/* Platform Tabs */}
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900 p-1 ring-1 ring-slate-800">
              {(
                [
                  { id: 'ios', label: 'iPhone / iPad', icon: Smartphone },
                  { id: 'android', label: 'Android', icon: Smartphone },
                  { id: 'desktop', label: 'Desktop', icon: Monitor },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = guideTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setGuideTab(t.id)}
                    className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
                      active
                        ? 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Step-by-step instructions */}
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-200">
              {guideTab === 'ios' && (
                <>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 font-mono text-[10px] font-bold text-blue-300">1</span>
                    <span>Buka situs ini di browser <strong>Safari</strong> (bukan browser dalam aplikasi).</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 font-mono text-[10px] font-bold text-blue-300">2</span>
                    <span className="flex flex-wrap items-center gap-1">
                      Ketuk tombol <strong>Bagikan / Share</strong> <Share className="inline h-3.5 w-3.5 text-blue-300" /> di bagian bawah layar.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 font-mono text-[10px] font-bold text-blue-300">3</span>
                    <span>Gulir ke bawah lalu pilih <strong>Add to Home Screen / Tambah ke Layar Utama</strong> → <strong>Tambah</strong>.</span>
                  </p>
                </>
              )}

              {guideTab === 'android' && (
                <>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-[10px] font-bold text-emerald-300">1</span>
                    <span>Buka situs ini menggunakan <strong>Google Chrome</strong>.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-[10px] font-bold text-emerald-300">2</span>
                    <span className="flex flex-wrap items-center gap-1">
                      Ketuk menu titik tiga <MoreVertical className="inline h-3.5 w-3.5 text-emerald-300" /> di pojok kanan atas.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-[10px] font-bold text-emerald-300">3</span>
                    <span>Pilih <strong>Install App / Tambahkan ke Layar Utama</strong> → konfirmasi <strong>Install</strong>.</span>
                  </p>
                </>
              )}

              {guideTab === 'desktop' && (
                <>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono text-[10px] font-bold text-amber-300">1</span>
                    <span>Gunakan <strong>Chrome</strong> atau <strong>Microsoft Edge</strong>.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono text-[10px] font-bold text-amber-300">2</span>
                    <span>Klik ikon <strong>Install / Layar dengan panah</strong> <Download className="inline h-3.5 w-3.5 text-amber-300" /> di sisi kanan address bar.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono text-[10px] font-bold text-amber-300">3</span>
                    <span>Klik <strong>Install</strong> untuk menambahkan shortcut Dojo Playbook ke Desktop.</span>
                  </p>
                </>
              )}
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-[10px] text-slate-300">
              <div className="flex flex-wrap items-center gap-2">
                <span className={isSecure ? 'text-emerald-300' : 'text-red-300'}>
                  {isSecure ? '✓ HTTPS / Aman' : '✗ Butuh HTTPS'}
                </span>
                <span className={swReady ? 'text-emerald-300' : 'text-amber-300'}>
                  {swReady ? '✓ Service Worker Aktif' : '… Menyiapkan Service Worker'}
                </span>
              </div>
              <p className="text-slate-400">
                Jika Chrome masih menampilkan <em>&ldquo;Buat pintasan&rdquo;</em>, muat ulang halaman (hapus cache tab lama) lalu tunggu ~5 detik sebelum klik <strong>Install App</strong>.
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Mendukung mode offline
              </span>
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-white hover:bg-slate-700"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
