import { Download, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { Lang, UI_TEXT } from '../i18n/translations';

interface PWAInstallButtonProps {
  lang: Lang;
  compact?: boolean;
}

export function PWAInstallButton({ lang, compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const t = UI_TEXT[lang];

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) setShowGuide(true);
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'h-10 sm:h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
        title={t.installTitle}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className={compact ? 'hidden md:inline' : ''}>{t.installBtn}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-[#0F172A] border border-slate-700 rounded-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-white leading-snug">
                {t.installTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.close}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-900 border border-slate-700 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
              {isIOS ? t.installIOSBody : t.installChromeBody}
            </p>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator({ lang }: { lang: Lang }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-950/95 border border-amber-500/50 text-amber-300 px-3.5 py-1.5 rounded-md text-xs font-medium shadow-lg flex items-center gap-2 whitespace-nowrap">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{UI_TEXT[lang].offlineMsg}</span>
    </div>
  );
}
