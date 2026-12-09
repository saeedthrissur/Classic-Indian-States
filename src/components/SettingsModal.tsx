import {
  ArrowLeft,
  Languages,
  Moon,
  Music,
  RotateCcw,
  Settings,
  Sun,
  Type,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Lang, UI_TEXT } from '../i18n/translations';
import { AppSettings, FontScale, ThemeMode } from '../types/game';

interface SettingsModalProps {
  lang: Lang;
  settings: AppSettings;
  activeProfileName: string;
  onChangeLang: (lang: Lang) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetGame: () => void;
  onClose: () => void;
}

export function SettingsModal({
  lang,
  settings,
  activeProfileName,
  onChangeLang,
  onUpdateSettings,
  onResetGame,
  onClose,
}: SettingsModalProps) {
  const t = UI_TEXT[lang];
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const fontScales: { id: FontScale; label: string }[] = [
    { id: 'small', label: t.fontSmall },
    { id: 'normal', label: t.fontNormal },
    { id: 'large', label: t.fontLarge },
  ];

  const themes: { id: ThemeMode; label: string; Icon: typeof Moon }[] = [
    { id: 'dark', label: t.darkModeBtn, Icon: Moon },
    { id: 'light', label: t.lightModeBtn, Icon: Sun },
  ];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/75 dark:bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-md max-h-[90vh] bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label={t.backBtn}
              className="h-9 inline-flex items-center gap-1 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{t.backBtn}</span>
            </button>
            <Settings className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 hidden sm:inline" />
            <h2 className="font-display text-base sm:text-lg font-bold truncate">
              {t.settingsTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* 1. Language */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Languages className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{t.languageLabel}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['ml', 'en'] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLang(code)}
                    className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-500 dark:bg-amber-400 dark:border-amber-300'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:border-slate-500'
                    }`}
                  >
                    {code === 'ml' ? 'മലയാളം' : 'English'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Dark / Light Theme */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Sun className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{t.themeLabel}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {themes.map(({ id, label, Icon }) => {
                const active = settings.theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: id })}
                    className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-500 dark:bg-amber-400 dark:border-amber-300'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:border-slate-500'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Font Size */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Type className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{t.fontSizeLabel}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {fontScales.map((fs) => {
                const active = settings.fontScale === fs.id;
                return (
                  <button
                    key={fs.id}
                    type="button"
                    onClick={() => onUpdateSettings({ fontScale: fs.id })}
                    className={`min-h-[42px] px-2.5 py-2 text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-500 dark:bg-amber-400 dark:border-amber-300'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:border-slate-500'
                    }`}
                  >
                    {fs.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Sound Effects & Background Music */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                <span>{t.soundEffectsLabel}</span>
              </span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`min-h-[38px] min-w-[74px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  settings.soundEnabled
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700'
                }`}
              >
                {settings.soundEnabled ? t.onLabel : t.offLabel}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                <Music
                  className={`w-4 h-4 ${
                    settings.musicEnabled
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-400'
                  }`}
                />
                <span>{t.bgMusicLabel}</span>
              </span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
                className={`min-h-[38px] min-w-[74px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  settings.musicEnabled
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700'
                }`}
              >
                {settings.musicEnabled ? t.onLabel : t.offLabel}
              </button>
            </div>
          </div>

          {/* 5. Reset Game (Inside Settings ONLY) */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-semibold text-red-600 dark:text-red-400">
              {t.resetZoneTitle}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.resetProfileDesc(activeProfileName)}
            </p>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-red-700 dark:text-red-300 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 border border-red-200 dark:border-red-800/70 rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.resetGame}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetGame();
                    onClose();
                  }}
                  className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-md transition-colors cursor-pointer"
                >
                  {t.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[40px] px-3 py-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
