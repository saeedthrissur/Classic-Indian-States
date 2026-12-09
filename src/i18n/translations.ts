import { DifficultyMode, DifficultyTier } from '../types/game';

export type Lang = 'ml' | 'en';

export const STATE_NAMES_ML: Record<string, string> = {
  goa: 'ഗോവ',
  sikkim: 'സിക്കിം',
  tripura: 'ത്രിപുര',
  mizoram: 'മിസോറാം',
  meghalaya: 'മേഘാലയ',
  nagaland: 'നാഗാലാൻഡ്',
  'himachal-pradesh': 'ഹിമാചൽ പ്രദേശ്',
  uttarakhand: 'ഉത്തരാഖണ്ഡ്',
  'andhra-pradesh': 'ആന്ധ്രാപ്രദേശ്',
  kerala: 'കേരളം',
  manipur: 'മണിപ്പൂർ',
  punjab: 'പഞ്ചാബ്',
  haryana: 'ഹരിയാന',
  'west-bengal': 'പശ്ചിമ ബംഗാൾ',
  jharkhand: 'ജാർഖണ്ഡ്',
  'arunachal-pradesh': 'അരുണാചൽ പ്രദേശ്',
  chhattisgarh: 'ഛത്തീസ്ഗഢ്',
  odisha: 'ഒഡീഷ',
  telangana: 'തെലങ്കാന',
  assam: 'അസം',
  karnataka: 'കർണാടക',
  gujarat: 'ഗുജറാത്ത്',
  bihar: 'ബീഹാർ',
  rajasthan: 'രാജസ്ഥാൻ',
  tamilnadu: 'തമിഴ്നാട്',
  maharashtra: 'മഹാരാഷ്ട്ര',
  'madhya-pradesh': 'മധ്യപ്രദേശ്',
  'uttar-pradesh': 'ഉത്തർപ്രദേശ്',
};

export const UT_NAMES_ML: Record<string, string> = {
  'Andaman and Nicobar Islands': 'ആൻഡമാൻ നിക്കോബാർ ദ്വീപുകൾ',
  Chandigarh: 'ചണ്ഡിഗഢ്',
  'Dadra and Nagar Haveli and Daman and Diu': 'ദാദ്ര നഗർ ഹവേലി & ദാമൻ ദിയു',
  Delhi: 'ഡൽഹി',
  'Jammu and Kashmir': 'ജമ്മു കശ്മീർ',
  Ladakh: 'ലഡാക്ക്',
  Lakshadweep: 'ലക്ഷദ്വീപ്',
  Puducherry: 'പുതുച്ചേരി',
};

export function getStateDisplayName(slug: string, englishName: string, lang: Lang): string {
  if (lang === 'en') return englishName;
  return STATE_NAMES_ML[slug] || englishName;
}

export function getRegionDisplayName(englishName: string, slug: string | undefined, lang: Lang): string {
  if (lang === 'en') return englishName;
  if (slug && STATE_NAMES_ML[slug]) return STATE_NAMES_ML[slug];
  return UT_NAMES_ML[englishName] || englishName;
}

export function getDifficultyLabel(diff: DifficultyTier, lang: Lang): string {
  if (lang === 'en') return diff;
  switch (diff) {
    case 'Easy':
      return 'ലളിതം';
    case 'Normal':
      return 'സാധാരണം';
    case 'Hard':
      return 'കഠിനം';
    case 'Very Hard':
      return 'അതികഠിനം';
  }
}

export function getModeLabel(mode: DifficultyMode, lang: Lang): string {
  if (lang === 'en') {
    switch (mode) {
      case 'beginner':
        return 'Beginner';
      case 'easy':
        return 'Easy';
      case 'medium':
        return 'Medium';
      case 'hard':
        return 'Hard';
    }
  }
  switch (mode) {
    case 'beginner':
      return 'തുടക്കം';
    case 'easy':
      return 'ലളിതം';
    case 'medium':
      return 'സാധാരണം';
    case 'hard':
      return 'കഠിനം';
  }
}

export const UI_TEXT = {
  ml: {
    brand: 'ഇന്ത്യൻ സ്റ്റേറ്റ്സ്',
    gameSubtitle: 'ക്ലാസിക് സ്ട്രാറ്റജി ഗെയിം',
    conqueredProgress: (n: number) => `${n} / 28 സംസ്ഥാനങ്ങൾ`,
    heroKicker: 'ക്ലാസിക് സ്ട്രാറ്റജി ഗെയിം · 28 സംസ്ഥാനങ്ങൾ',
    heroTitle: 'ഇന്ത്യൻ സ്റ്റേറ്റ്സ്',
    heroDesc:
      'ഇന്ത്യയിലെ 28 സംസ്ഥാനങ്ങളിലും ജില്ലകളിലും നിങ്ങളുടെ സ്വാധീനം വ്യാപിപ്പിക്കൂ. വലിച്ചു വിടുന്നതിലൂടെ 50% ശക്തി കൈമാറി മുന്നേറൂ.',
    continueLevel: (lvl: number, name: string) => `മുന്നേറൂ · ഘട്ടം ${lvl}: ${name}`,
    startLevel: (lvl: number, name: string) => `മുന്നേറൂ · ഘട്ടം ${lvl}: ${name}`,
    allStatesBtn: '28 സംസ്ഥാനങ്ങൾ',
    rulesTitle: 'കളിക്കേണ്ട വിധം',
    rule1Title: 'വലിച്ചു മുന്നേറുക (50%)',
    rule1Desc:
      'നിങ്ങളുടെ കേന്ദ്രത്തിൽ നിന്ന് മറ്റൊരു ജില്ലയിലേക്ക് വലിച്ചാൽ പകുതി ശക്തി അങ്ങോട്ട് നീങ്ങും.',
    rule2Title: 'ഒരുമിച്ചുള്ള നീക്കം',
    rule2Desc:
      'പല കേന്ദ്രങ്ങളിലൂടെ വലിച്ചോ "എല്ലാ കേന്ദ്രങ്ങളും" അമർത്തിയോ ഒരുമിച്ച് മുന്നേറാം.',
    rule3Title: 'കൂടുതൽ ടീമുകൾ',
    rule3Desc:
      '2 ടീമുകളോടെ തുടങ്ങി 28 സംസ്ഥാനങ്ങൾ പൂർത്തിയാക്കുമ്പോൾ 3 മുതൽ 7 ടീമുകൾ വരെയുള്ള ഘട്ടങ്ങൾ തുറക്കും.',
    quickHowTo: 'കേന്ദ്രത്തിൽ നിന്ന് വലിച്ചു മുന്നേറൂ · Space: വേഗത കൂട്ടാൻ',
    footerLeft: 'മൗസും ടച്ചും ഉപയോഗിക്കാം · വേഗത കൂട്ടാൻ Space',
    footerRight: '28 സംസ്ഥാനങ്ങളും 8 കേന്ദ്രഭരണ പ്രദേശങ്ങളും',
    levelShort: (lvl: number, name: string) => `ഘട്ടം ${lvl}/28 · ${name}`,
    you: 'നിങ്ങൾ',
    neutral: 'നിഷ്പക്ഷം',
    rival: 'മറ്റ് ടീം',
    statesNav: 'ഭൂപടം',
    backBtn: 'തിരികെ',
    backToHomeTitle: 'പ്രധാന സ്ക്രീനിലേക്ക് മടങ്ങുക',
    backToMenuBtn: 'പ്രധാന പേജ്',
    pause: 'നിർത്തുക',
    resume: 'തുടരുക',
    restart: 'വീണ്ടും',
    loadingMap: (name: string) => `${name} ഭൂപടം ഒരുങ്ങുന്നു...`,
    yourTerritory: 'നിങ്ങളുടെ കേന്ദ്രം',
    rivalTerritory: 'മറ്റ് ടീം കേന്ദ്രം',
    neutralTerritory: 'സ്വതന്ത്ര മേഖല',
    troopsCount: (n: number) => `${n} യൂണിറ്റ്`,
    rivalEliminated: 'മറ്റ് ടീമുകൾ പിന്മാറി · ബാക്കി മേഖലകളിലേക്ക് കൂടി മുന്നേറൂ',
    surge: 'കുതിപ്പ്',
    allBasesBtn: 'എല്ലാ കേന്ദ്രങ്ങളും',
    dragHint: 'മുന്നേറാൻ വലിക്കുക',
    pickStartPrompt: 'തുടക്കം കുറിക്കാൻ ഏതെങ്കിലും ഒരു ജില്ലയിൽ തൊടുക!',
    youStartPulse: 'നിങ്ങൾ',
    strikePreview: (n: number) => `മുന്നേറ്റം ${n}`,
    reinforcePreview: (n: number) => `+${n} പിന്തുണ`,
    capturedPulse: 'സ്വന്തമാക്കി',
    lostPulse: 'നഷ്ടമായി',
    campaignTitle: 'ഇന്ത്യൻ ഭൂപടം · 28 ഘട്ടങ്ങൾ',
    akhandAchieved: '28 സംസ്ഥാനങ്ങളും സ്വന്തമാക്കി!',
    unlockAll: 'എല്ലാം തുറക്കുക',
    standardLock: 'സാധാരണ ക്രമം',
    utTag: 'കേന്ദ്രഭരണ പ്രദേശം',
    utDesc: 'കേന്ദ്രഭരണ പ്രദേശം (പ്രത്യേക മേഖല)',
    districtsLabel: (n: number) => `${n} ജില്ലകൾ`,
    legendConquered: 'സ്വന്തമാക്കിയവ',
    legendActive: 'നിലവിലെ ഘട്ടം',
    legendUnlocked: 'തുറന്നവ',
    legendUT: 'കേന്ദ്രഭരണ പ്രദേശം (8)',
    listHeaderLeft: '28 ഇന്ത്യൻ സംസ്ഥാനങ്ങൾ',
    listHeaderRight: 'തിരഞ്ഞെടുക്കുക',
    play: 'മുന്നേറൂ',
    endWon: 'മുന്നേറ്റം വിജയിച്ചു!',
    endLost: 'മറ്റ് ടീം മുന്നിലെത്തി',
    endPaused: 'കളി നിർത്തിവച്ചു',
    endRoundTitle: (teams: number) => `${teams} ടീമുകളുടെ ഘട്ടം പൂർത്തിയായി!`,
    endAkhand: 'സമ്പൂർണ്ണ വിജയം!',
    endWonDesc: (name: string) => `${name} പൂർണ്ണമായും നിങ്ങളുടെ സ്വാധീനത്തിലായി. അടുത്ത സംസ്ഥാനത്തേക്ക് മുന്നേറാം.`,
    endLostDesc: (name: string) => `${name} ഘട്ടത്തിൽ മറ്റ് ടീമുകൾ മുന്നിലെത്തി. പുതിയ തന്ത്രവുമായി വീണ്ടും മുന്നേറൂ.`,
    endPausedDesc: 'തയ്യാറാകുമ്പോൾ മുന്നേറ്റം തുടരാം.',
    endRoundDesc: (modeName: string, teams: number, nextTeams: number | null) =>
      nextTeams
        ? `${modeName} മോഡിലെ ${teams} ടീമുകളുള്ള 28 സംസ്ഥാനങ്ങളും നിങ്ങൾ പൂർത്തിയാക്കി! ഇനി ${nextTeams} ടീമുകളുള്ള ഘട്ടം തുറന്നു.`
        : `${modeName} മോഡിലെ 7 ടീമുകളുള്ള 28 സംസ്ഥാനങ്ങളും നിങ്ങൾ പൂർത്തിയാക്കി! അടുത്ത മോഡിലേക്ക് മുന്നേറാം.`,
    endAkhandDesc: 'എല്ലാ മോഡുകളിലെയും 28 ഇന്ത്യൻ സംസ്ഥാനങ്ങളും നിങ്ങൾ വിജയകരമായി പൂർത്തിയാക്കി!',
    nextRoundBtn: (nextTeams: number) => `അടുത്തത്: ${nextTeams} ടീമുകൾ`,
    nextModeBtn: (nextModeName: string) => `അടുത്ത മോഡ്: ${nextModeName}`,
    statTime: 'സമയം',
    statCaptures: 'നേടിയ മേഖലകൾ',
    statSent: 'അയച്ച യൂണിറ്റുകൾ',
    nextLevel: 'അടുത്ത സംസ്ഥാനം',
    retryLevel: 'വീണ്ടും ശ്രമിക്കുക',
    replayLevel: 'വീണ്ടും കളിക്കുക',
    resumeBattle: 'മുന്നേറ്റം തുടരുക',
    viewUnifiedIndia: 'ഇന്ത്യൻ ഭൂപടം കാണുക',
    allStatesBtnEnd: 'സംസ്ഥാനങ്ങൾ',
    installBtn: 'ആപ്പ് ഇൻസ്റ്റാൾ',
    installTitle: 'ഫോണിലോ ഡെസ്ക്ടോപ്പിലോ സേവ് ചെയ്യുക',
    installIOSBody: '1. Safari-യിലെ Share ബട്ടൺ അമർത്തുക.\n2. താഴേക്ക് സ്ക്രോൾ ചെയ്ത് "Add to Home Screen" തിരഞ്ഞെടുക്കുക.',
    installChromeBody:
      'Chrome-ൽ ഡെസ്ക്ടോപ്പ് ഷോർട്ട്കട്ട് ചേർക്കാൻ: മുകളിൽ വലതുവശത്തെ മെനു (⋮) → "Cast, save, and share" → "Install page as app" അല്ലെങ്കിൽ "Create shortcut" അമർത്തുക.',
    close: 'അടയ്ക്കുക',
    resetGame: 'കളി റീസെറ്റ് ചെയ്യുക',
    confirmReset: 'ഉറപ്പാണോ? എല്ലാം മായ്ക്കുക',
    cancel: 'വേണ്ട',
    offlineMsg: 'ഓഫ്‌ലൈൻ മോഡ് · സേവ് ചെയ്ത ഭൂപടങ്ങൾ ഉപയോഗിക്കുന്നു',
    chooseColor: 'നിങ്ങളുടെ നിറം:',
    modeTitle: 'കളി മോഡ്:',
    teamsTitle: 'ടീമുകൾ:',
    teamsLabel: (rivals: number) => `${rivals + 1} ടീമുകൾ`,
    rivalsCountLabel: (n: number) => (n === 1 ? '1 എതിരാളി' : `${n} എതിരാളികൾ`),
    profileLabel: 'കളിക്കാരൻ:',
    switchAccountBtn: 'അക്കൗണ്ട് മാറുക',
    profilesModalTitle: 'കളിക്കാരുടെ അക്കൗണ്ടുകൾ',
    profilesModalDesc:
      'ഈ ബ്രൗസറിൽ തന്നെ പലർക്കും വെവ്വേറെ അക്കൗണ്ടുകൾ ഉണ്ടാക്കാം. ഓരോരുത്തരുടെയും ലെവലുകൾ അതാത് പേരിൽ സേവ് ആകും.',
    createNewProfile: 'പുതിയ അക്കൗണ്ട് ഉണ്ടാക്കുക',
    enterPlayerName: 'പേര് നൽകുക (ഉദാ: അർജുൻ)',
    addProfileBtn: 'ഉണ്ടാക്കുക',
    activeProfileTag: 'സജീവം',
    renameBtn: 'പേര് മാറ്റുക',
    saveNameBtn: 'സേവ്',
    deleteProfileBtn: 'നീക്കുക',
    confirmDeleteBtn: 'ഉറപ്പാണോ?',
    defaultPlayerName: 'കളിക്കാരൻ 1',
    duplicateNameError: 'ഈ പേരിൽ മറ്റൊരു അക്കൗണ്ട് ഉണ്ട്',
    emptyNameError: 'ദയവായി ഒരു പേര് നൽകുക',
    profileLevelSummary: (lvl: number) => `ഘട്ടം ${lvl}/28`,
    settingsBtn: 'സെറ്റിംഗ്സ്',
    settingsTitle: 'സെറ്റിംഗ്സ്',
    languageLabel: 'ഭാഷ',
    themeLabel: 'തീം (മോഡ്)',
    darkModeBtn: 'ഡാർക്ക്',
    lightModeBtn: 'ലൈറ്റ്',
    fontSizeLabel: 'ഫോണ്ട് വലിപ്പം',
    fontSmall: 'ചെറുത്',
    fontNormal: 'സാധാരണം',
    fontLarge: 'വലുത്',
    soundEffectsLabel: 'സൗണ്ട് ഇഫക്റ്റുകൾ',
    bgMusicLabel: 'പശ്ചാത്തല സംഗീതം',
    onLabel: 'ഓൺ',
    offLabel: 'ഓഫ്',
    resetZoneTitle: 'കളി റീസെറ്റ്',
    resetProfileDesc: (name: string) => `"${name}" എന്ന അക്കൗണ്ടിലെ ലെവലുകൾ ആദ്യം മുതൽ തുടങ്ങും.`,
    leaderboardBtn: 'ലീഡർബോർഡ്',
    accountsTab: 'അക്കൗണ്ടുകൾ',
    leaderboardTab: 'മത്സരം · ലീഡർബോർഡ്',
    pointsUnit: 'മാർക്ക്',
    leadingLabel: 'ഒന്നാം സ്ഥാനം',
    pointsBehindLeader: (n: number) => `${n} മാർക്കിന് പിന്നിൽ`,
    pointsBehindRank: (n: number, rank: number) => `#${rank}-നേക്കാൾ ${n} പിന്നിൽ`,
    leadMarginText: (n: number) => (n > 0 ? `+${n} മാർക്ക് മുന്നിൽ` : 'ഒന്നാം സ്ഥാനം'),
    playTimeLabel: 'കളിച്ച സമയം',
    winsLabel: 'ജയം',
    totalClearsLabel: 'ആകെ വിജയം',
    furthestLabel: 'മുന്നേറ്റം',
    addMoreToCompete: 'മറ്റൊരു കളിക്കാരന്റെ അക്കൗണ്ട് കൂടി ചേർത്താൽ നിങ്ങൾക്ക് പരസ്പരം മത്സരിക്കാം!',
    scoringNote: 'സംസ്ഥാനം പൂർത്തിയാക്കുമ്പോൾ മോഡും ടീമുകളും അനുസരിച്ച് മാർക്ക് ലഭിക്കും.',
  },
  en: {
    brand: 'Indian States',
    gameSubtitle: 'Classic Strategy Game',
    conqueredProgress: (n: number) => `${n} / 28 States`,
    heroKicker: 'Classic Strategy Game · 28 Indian States',
    heroTitle: 'Indian States',
    heroDesc:
      'Expand your presence across all 28 Indian states and districts. Drag from any hub to send 50% influence and outpace rival teams.',
    continueLevel: (lvl: number, name: string) => `Advance · Stage ${lvl}: ${name}`,
    startLevel: (lvl: number, name: string) => `Advance · Stage ${lvl}: ${name}`,
    allStatesBtn: 'All 28 States Map',
    rulesTitle: 'How to Play',
    rule1Title: 'Drag to Advance (50%)',
    rule1Desc:
      'Drag from any owned hub to another district to send half of your current units forward.',
    rule2Title: 'Multi-Hub Coordination',
    rule2Desc:
      'Sweep across multiple friendly hubs or tap "All Hubs" to expand simultaneously.',
    rule3Title: 'Growing Teams',
    rule3Desc:
      'Begin with 2 Teams and clear all 28 states to unlock 3 through 7 Teams across Beginner to Hard modes.',
    quickHowTo: 'Drag from any hub to advance · Space: Boost speed',
    footerLeft: 'Mouse & Touch Supported · Spacebar for Boost',
    footerRight: '28 States & 8 Union Territories',
    levelShort: (lvl: number, name: string) => `Stage ${lvl}/28 · ${name}`,
    you: 'You',
    neutral: 'Open',
    rival: 'Other Teams',
    statesNav: 'States',
    backBtn: 'Back',
    backToHomeTitle: 'Back to Home Screen',
    backToMenuBtn: 'Home Menu',
    pause: 'Pause',
    resume: 'Resume',
    restart: 'Restart',
    loadingMap: (name: string) => `Preparing ${name} Map...`,
    yourTerritory: 'Your Hub',
    rivalTerritory: 'Other Team Hub',
    neutralTerritory: 'Open Region',
    troopsCount: (n: number) => `${n} units`,
    rivalEliminated: 'Other teams out · Expand into remaining open districts',
    surge: 'Boost',
    allBasesBtn: 'All Hubs',
    dragHint: 'Drag to advance',
    pickStartPrompt: 'Tap any district to start here!',
    youStartPulse: 'YOU',
    strikePreview: (n: number) => `Advance ${n}`,
    reinforcePreview: (n: number) => `+${n} Support`,
    capturedPulse: 'Claimed',
    lostPulse: 'Lost',
    campaignTitle: 'All-India Map · 28 Stages',
    akhandAchieved: 'All 28 States Complete!',
    unlockAll: 'Unlock All 28',
    standardLock: 'Standard Order',
    utTag: 'Union Territory',
    utDesc: 'Union Territory (special region)',
    districtsLabel: (n: number) => `${n} Districts`,
    legendConquered: 'Completed State',
    legendActive: 'Current Stage',
    legendUnlocked: 'Unlocked State',
    legendUT: 'Union Territory (8)',
    listHeaderLeft: '28 Official Indian States',
    listHeaderRight: 'Select to Play',
    play: 'Advance',
    endWon: 'STAGE CLEARED!',
    endLost: 'OUTPACED',
    endPaused: 'GAME PAUSED',
    endRoundTitle: (teams: number) => `${teams}-TEAM STAGE COMPLETE!`,
    endAkhand: 'ALL 28 STATES COMPLETE!',
    endWonDesc: (name: string) => `${name} is fully aligned with your team. Ready to advance to the next state.`,
    endLostDesc: (name: string) => `Other teams moved ahead in ${name}. Try a fresh strategy and advance again.`,
    endPausedDesc: 'Your hubs are waiting. Resume whenever you are ready.',
    endRoundDesc: (modeName: string, teams: number, nextTeams: number | null) =>
      nextTeams
        ? `You completed all 28 states with ${teams} Teams in ${modeName} mode! ${nextTeams} Teams is now unlocked.`
        : `You completed 7-Team mode across all 28 states in ${modeName}! Ready for the next difficulty mode.`,
    endAkhandDesc: 'All twenty-eight Indian States across every mode have been completed by your team!',
    nextRoundBtn: (nextTeams: number) => `Next: ${nextTeams} Teams`,
    nextModeBtn: (nextModeName: string) => `Next Mode: ${nextModeName}`,
    statTime: 'Duration',
    statCaptures: 'Regions Claimed',
    statSent: 'Units Sent',
    nextLevel: 'Next State',
    retryLevel: 'Try Again',
    replayLevel: 'Play Again',
    resumeBattle: 'Continue',
    viewUnifiedIndia: 'View India Map',
    allStatesBtnEnd: 'All States',
    installBtn: 'Install App',
    installTitle: 'Add Desktop / Home Screen Shortcut',
    installIOSBody: '1. Tap the Share button in Safari.\n2. Scroll down and tap "Add to Home Screen".',
    installChromeBody:
      'In Chrome, open the menu (⋮) → "Cast, save, and share" → "Install page as app" or "Create shortcut".',
    close: 'Close',
    resetGame: 'Reset Game',
    confirmReset: 'Confirm Reset',
    cancel: 'Cancel',
    offlineMsg: 'Offline Mode · Using cached maps',
    chooseColor: 'Your Color:',
    modeTitle: 'Difficulty Mode:',
    teamsTitle: 'Teams:',
    teamsLabel: (rivals: number) => `${rivals + 1} Teams`,
    rivalsCountLabel: (n: number) => (n === 1 ? '1 Rival' : `${n} Rivals`),
    profileLabel: 'Player:',
    switchAccountBtn: 'Switch Account',
    profilesModalTitle: 'Player Accounts',
    profilesModalDesc:
      'Create separate local profiles in this browser. Each player’s progress, level, and color stay saved under their name.',
    createNewProfile: 'Create New Account',
    enterPlayerName: 'Enter player name',
    addProfileBtn: 'Create',
    activeProfileTag: 'Active',
    renameBtn: 'Rename',
    saveNameBtn: 'Save',
    deleteProfileBtn: 'Delete',
    confirmDeleteBtn: 'Confirm?',
    defaultPlayerName: 'Player 1',
    duplicateNameError: 'An account with this name already exists',
    emptyNameError: 'Please enter a name',
    profileLevelSummary: (lvl: number) => `Stage ${lvl}/28`,
    settingsBtn: 'Settings',
    settingsTitle: 'Settings',
    languageLabel: 'Language',
    themeLabel: 'Theme',
    darkModeBtn: 'Dark',
    lightModeBtn: 'Light',
    fontSizeLabel: 'Font Size',
    fontSmall: 'Small',
    fontNormal: 'Normal',
    fontLarge: 'Large',
    soundEffectsLabel: 'Sound Effects',
    bgMusicLabel: 'Background Music',
    onLabel: 'On',
    offLabel: 'Off',
    resetZoneTitle: 'Reset Game',
    resetProfileDesc: (name: string) => `Resets saved progress for "${name}" back to Stage 1.`,
    leaderboardBtn: 'Leaderboard',
    accountsTab: 'Accounts',
    leaderboardTab: 'Leaderboard',
    pointsUnit: 'pts',
    leadingLabel: 'Leading',
    pointsBehindLeader: (n: number) => `${n} pts behind #1`,
    pointsBehindRank: (n: number, rank: number) => `-${n} from #${rank}`,
    leadMarginText: (n: number) => (n > 0 ? `+${n} pts lead` : 'Leading'),
    playTimeLabel: 'Time Played',
    winsLabel: 'Wins',
    totalClearsLabel: 'States Cleared',
    furthestLabel: 'Progress',
    addMoreToCompete: 'Create another player account in the Accounts tab to compete together!',
    scoringNote: 'Points scale with each state completed across higher difficulty modes and team counts.',
  },
} as const;

