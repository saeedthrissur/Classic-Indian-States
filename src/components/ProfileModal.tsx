import { ArrowLeft, Check, Clock, Pencil, Trash2, Trophy, UserPlus, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FACTION_PALETTES, SELECTABLE_COLORS } from '../data/factions';
import { getModeLabel, Lang, UI_TEXT } from '../i18n/translations';
import { FactionColorId, PlayerProfile } from '../types/game';
import {
  computeProfileLeaderboard,
  formatPlayDuration,
  getSuggestedNextColor,
} from '../utils/profileStorage';

interface ProfileModalProps {
  profiles: PlayerProfile[];
  activeProfileId: string;
  lang: Lang;
  initialTab?: 'accounts' | 'leaderboard';
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, color: FactionColorId) => void;
  onRenameProfile: (profileId: string, nextName: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onClose: () => void;
}

export function ProfileModal({
  profiles,
  activeProfileId,
  lang,
  initialTab = 'accounts',
  onSelectProfile,
  onCreateProfile,
  onRenameProfile,
  onDeleteProfile,
  onClose,
}: ProfileModalProps) {
  const t = UI_TEXT[lang];
  const [tab, setTab] = useState<'accounts' | 'leaderboard'>(initialTab);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<FactionColorId>(() => getSuggestedNextColor(profiles));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const leaderboard = computeProfileLeaderboard(profiles);
  const entryById = new Map(leaderboard.map((e) => [e.profile.id, e]));
  const activeEntry = entryById.get(activeProfileId) ?? leaderboard[0];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setErrorMsg(t.emptyNameError);
      return;
    }
    const exists = profiles.some((p) => p.name.trim().toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setErrorMsg(t.duplicateNameError);
      return;
    }
    setErrorMsg(null);
    onCreateProfile(trimmed, newColor);
    setNewName('');
  };

  const handleSaveRename = (profileId: string) => {
    const trimmed = editValue.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    const exists = profiles.some(
      (p) => p.id !== profileId && p.name.trim().toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setErrorMsg(t.duplicateNameError);
      return;
    }
    setErrorMsg(null);
    onRenameProfile(profileId, trimmed);
    setEditingId(null);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/75 dark:bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-xl max-h-[90vh] bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 rounded-lg shadow-2xl flex flex-col overflow-hidden">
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
            {tab === 'leaderboard' ? (
              <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 hidden sm:inline" />
            ) : (
              <Users className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 hidden sm:inline" />
            )}
            <h2 className="font-display text-base sm:text-lg font-bold truncate">
              {tab === 'leaderboard' ? t.leaderboardTab : t.profilesModalTitle}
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

        {/* Clean Segmented Tab Bar */}
        <div className="px-4 sm:px-5 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-900 rounded-md">
            <button
              type="button"
              onClick={() => setTab('accounts')}
              className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'accounts'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{t.accountsTab}</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                ({profiles.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('leaderboard')}
              className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'leaderboard'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{t.leaderboardBtn}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {tab === 'leaderboard' ? (
            <div className="space-y-4">
              {/* Active Player Quick Summary */}
              {activeEntry && (
                <div className="pb-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-slate-600 dark:text-slate-300">
                    <span className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400 mr-1.5">
                      #{activeEntry.rank}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {activeEntry.profile.name}
                    </span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {activeEntry.score} {t.pointsUnit}
                    </span>
                  </div>
                  <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400 font-sans">
                    {activeEntry.rank === 1
                      ? leaderboard.length > 1
                        ? t.leadMarginText(activeEntry.score - leaderboard[1].score)
                        : t.leadingLabel
                      : t.pointsBehindLeader(activeEntry.pointsBehindLeader)}
                  </div>
                </div>
              )}

              {/* Ranked Standings List */}
              <div className="space-y-2.5">
                {leaderboard.map((entry) => {
                  const isActive = entry.profile.id === activeProfileId;
                  const pal =
                    FACTION_PALETTES[entry.profile.save.playerColor] || FACTION_PALETTES.amber;
                  const pct = Math.min(100, Math.round((entry.furthestClearedCount / 28) * 100));
                  const leadOverSecond =
                    entry.rank === 1 && leaderboard.length > 1
                      ? entry.score - leaderboard[1].score
                      : 0;

                  return (
                    <div
                      key={entry.profile.id}
                      className={`rounded-md border p-3.5 space-y-2.5 transition-colors ${
                        isActive
                          ? 'bg-amber-50/70 border-amber-500 dark:bg-amber-500/10 dark:border-amber-400/70'
                          : 'bg-slate-50 border-slate-200 dark:bg-slate-900/70 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`font-mono tabular-nums text-sm font-bold w-7 shrink-0 ${
                              entry.rank === 1
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            #{entry.rank}
                          </span>
                          <span
                            className="w-8 h-8 rounded-full shrink-0 border-2 border-white shadow-xs flex items-center justify-center text-xs font-bold text-slate-950"
                            style={{ backgroundColor: pal.swatchHex }}
                          >
                            {entry.profile.name.slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                {entry.profile.name}
                              </span>
                              {isActive && (
                                <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                                  · {t.activeProfileTag}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {t.furthestLabel}: {getModeLabel(entry.furthestMode, lang)} ·{' '}
                              {t.teamsLabel(entry.furthestRivals)} ·{' '}
                              {t.profileLevelSummary(entry.furthestLevel)}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono tabular-nums text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                            {entry.score}{' '}
                            <span className="text-xs font-sans font-medium text-slate-500 dark:text-slate-400">
                              {t.pointsUnit}
                            </span>
                          </div>
                          <div
                            className={`text-[11px] font-medium whitespace-nowrap ${
                              entry.rank === 1
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {entry.rank === 1
                              ? leaderboard.length > 1
                                ? t.leadMarginText(leadOverSecond)
                                : t.leadingLabel
                              : t.pointsBehindLeader(entry.pointsBehindLeader)}
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="h-1.5 w-full rounded-sm bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full transition-[width] duration-200"
                          style={{ width: `${pct}%`, backgroundColor: pal.swatchHex }}
                        />
                      </div>

                      {/* Stats Footer Line */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400 font-mono tabular-nums font-sans">
                        <span>
                          {t.totalClearsLabel}:{' '}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {entry.totalClears}
                          </strong>{' '}
                          · {t.winsLabel}:{' '}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {entry.battlesWon}
                          </strong>
                          {entry.rank > 2 && entry.pointsBehindAbove > 0 && entry.pointsBehindAbove !== entry.pointsBehindLeader && (
                            <>
                              {' '}
                              · {t.pointsBehindRank(entry.pointsBehindAbove, entry.rank - 1)}
                            </>
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                          <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          {t.playTimeLabel}:{' '}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {formatPlayDuration(entry.totalPlayTimeSec, lang)}
                          </strong>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {profiles.length === 1 && (
                <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <span>{t.addMoreToCompete}</span>
                  <button
                    type="button"
                    onClick={() => setTab('accounts')}
                    className="px-3 py-1.5 font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md whitespace-nowrap cursor-pointer shrink-0"
                  >
                    {t.accountsTab}
                  </button>
                </div>
              )}

              <p className="text-[11px] text-slate-500 dark:text-slate-500 leading-relaxed">
                {t.scoringNote}
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.profilesModalDesc}
              </p>

              {/* Existing Profiles List */}
              <div className="space-y-2.5">
                {profiles.map((prof) => {
                  const isActive = prof.id === activeProfileId;
                  const pal = FACTION_PALETTES[prof.save.playerColor] || FACTION_PALETTES.amber;
                  const round = prof.save.progress[prof.save.selectedMode][prof.save.selectedRivals];
                  const entry = entryById.get(prof.id);
                  const isEditing = editingId === prof.id;
                  const isConfirmDelete = confirmDeleteId === prof.id;

              return (
                <div
                  key={prof.id}
                  className={`rounded-md border p-3 transition-colors ${
                    isActive
                      ? 'bg-amber-50 border-amber-500 dark:bg-amber-500/10 dark:border-amber-400/70'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-400 dark:bg-slate-900/75 dark:border-slate-800 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    {isEditing ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={editValue}
                          maxLength={24}
                          autoFocus
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRename(prof.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="flex-1 min-w-0 h-9 px-2.5 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white border border-amber-500 dark:border-amber-400/70 rounded-md focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRename(prof.id)}
                          className="h-9 px-3 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md cursor-pointer whitespace-nowrap"
                        >
                          {t.saveNameBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-9 px-2 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProfile(prof.id);
                            onClose();
                          }}
                          className="flex-1 min-w-0 text-left flex items-center gap-3 cursor-pointer"
                        >
                          <span
                            className="w-8 h-8 rounded-full shrink-0 border-2 border-white shadow-xs flex items-center justify-center text-xs font-bold text-slate-950"
                            style={{ backgroundColor: pal.swatchHex }}
                          >
                            {prof.name.slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                {prof.name}
                              </span>
                              {isActive && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                                  <Check className="w-3.5 h-3.5" />
                                  {t.activeProfileTag}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono tabular-nums font-sans mt-0.5">
                              {getModeLabel(prof.save.selectedMode, lang)} ·{' '}
                              {t.teamsLabel(prof.save.selectedRivals)} ·{' '}
                              {t.profileLevelSummary(round.unlockedLevel)}
                              {entry ? (
                                <>
                                  {' '}
                                  · {entry.score} {t.pointsUnit} ·{' '}
                                  {formatPlayDuration(entry.totalPlayTimeSec, lang)}
                                </>
                              ) : null}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              setEditingId(prof.id);
                              setEditValue(prof.name);
                            }}
                            title={t.renameBtn}
                            aria-label={t.renameBtn}
                            className="w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          {profiles.length > 1 && !isConfirmDelete && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(prof.id)}
                              title={t.deleteProfileBtn}
                              aria-label={t.deleteProfileBtn}
                              className="w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {isConfirmDelete && (
                            <div className="flex items-center gap-1 bg-white dark:bg-slate-950 border border-red-400 dark:border-red-500/60 rounded-md p-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  onDeleteProfile(prof.id);
                                }}
                                className="px-2 py-1 text-[11px] font-semibold text-white bg-red-600 hover:bg-red-500 rounded-sm cursor-pointer whitespace-nowrap"
                              >
                                {t.confirmDeleteBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1.5 py-1 text-[11px] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                              >
                                {t.cancel}
                              </button>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Create New Account Form */}
          <form
            onSubmit={handleCreateSubmit}
            className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <UserPlus className="w-4 h-4" />
              <span>{t.createNewProfile}</span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newName}
                maxLength={24}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={t.enterPlayerName}
                className="flex-1 min-w-0 h-11 px-3 text-sm bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400 rounded-md focus:outline-none"
              />
              <button
                type="submit"
                className="h-11 px-4 text-xs sm:text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.addProfileBtn}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SELECTABLE_COLORS.map((cId) => {
                const pal = FACTION_PALETTES[cId];
                const selected = newColor === cId;
                return (
                  <button
                    key={cId}
                    type="button"
                    onClick={() => setNewColor(cId)}
                    aria-label={cId}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer flex items-center justify-center ${
                      selected
                        ? 'scale-110 border-slate-900 dark:border-white'
                        : 'border-slate-300 dark:border-slate-700 opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: pal.swatchHex }}
                  >
                    {selected && <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" />}
                  </button>
                );
              })}
            </div>

            {errorMsg && <div className="text-xs text-red-600 dark:text-red-400">{errorMsg}</div>}
          </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
