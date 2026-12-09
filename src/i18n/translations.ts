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
    brand: 'ഭാരത വിജയം',
    conqueredProgress: (n: number) => `${n} / 28 സംസ്ഥാനങ്ങൾ നേടി`,
    heroKicker: 'ക്ലാസിക് സൈനിക തന്ത്രഗെയിം · 28 ഇന്ത്യൻ സംസ്ഥാനങ്ങൾ',
    heroTitle: 'ഇരുപത്തിയെട്ട് സംസ്ഥാനങ്ങളും ഒന്നിപ്പിക്കൂ',
    heroDesc:
      'ഇന്ത്യയിലെ സംസ്ഥാനങ്ങളുടെയും ജില്ലകളുടെയും യഥാർത്ഥ ഭൂപടത്തിൽ പട നയിക്കൂ. വിരൽ വലിച്ച് പകുതി സൈന്യത്തെ അയക്കൂ; 2 മുതൽ 7 ടീമുകൾ വരെയുള്ള പോരാട്ടങ്ങളിൽ വിജയം നേടൂ.',
    continueLevel: (lvl: number, name: string) => `തുടരുക · ഘട്ടം ${lvl}: ${name}`,
    startLevel: (lvl: number, name: string) => `കളി തുടങ്ങുക · ഘട്ടം ${lvl}: ${name}`,
    allStatesBtn: '28 സംസ്ഥാനങ്ങൾ',
    rulesTitle: 'കളിയുടെ നിയമങ്ങൾ',
    rule1Title: '01. വലിച്ച് സൈന്യത്തെ അയക്കുക (50%)',
    rule1Desc:
      'നിങ്ങളുടെ താവളത്തിൽ നിന്ന് മറ്റൊരു ജില്ലയിലേക്ക് വിരലോ മൗസോ വലിച്ചാൽ പകുതി സൈന്യം അങ്ങോട്ട് നീങ്ങും.',
    rule2Title: '02. പല താവളങ്ങളിൽ നിന്ന് ഒരുമിച്ച് ആക്രമണം',
    rule2Desc:
      'വിരൽ വിടുന്നതിന് മുമ്പ് നിങ്ങളുടെ മറ്റ് താവളങ്ങളിലൂടെയും കടന്നുപോകുകയോ "എല്ലാ താവളങ്ങളും" അമർത്തുകയോ ചെയ്താൽ ഒരുമിച്ച് ആക്രമിക്കാം.',
    rule3Title: '03. സൈനിക വളർച്ചയും ടീം ക്രമവും',
    rule3Desc:
      '2 ടീമുകൾ (1 ശത്രു) കൊണ്ട് തുടങ്ങി 28 സംസ്ഥാനങ്ങൾ നേടുമ്പോൾ 3, 4, 5, 6, 7 ടീമുകളിലേക്ക് കടക്കാം.',
    footerLeft: 'മൗസും ടച്ചും ഉപയോഗിക്കാം · വേഗത കൂട്ടാൻ Space അമർത്തുക',
    footerRight: '28 സംസ്ഥാനങ്ങളും 8 കേന്ദ്രഭരണ പ്രദേശങ്ങളും',
    levelShort: (lvl: number, name: string) => `ഘട്ടം ${lvl}/28 · ${name}`,
    you: 'നിങ്ങൾ',
    neutral: 'നിഷ്പക്ഷം',
    rival: 'ശത്രു',
    statesNav: 'ഭൂപടം',
    pause: 'നിർത്തുക',
    resume: 'തുടരുക',
    restart: 'വീണ്ടും',
    loadingMap: (name: string) => `${name} ഭൂപടം ഒരുങ്ങുന്നു...`,
    yourTerritory: 'നിങ്ങളുടെ താവളം',
    rivalTerritory: 'ശത്രു താവളം',
    neutralTerritory: 'നിഷ്പക്ഷം',
    troopsCount: (n: number) => `${n} സൈനികർ`,
    rivalEliminated: 'ശത്രുക്കൾ തോറ്റു · ബാക്കി നിഷ്പക്ഷ ജില്ലകൾ കൂടി പിടിച്ചെടുക്കൂ',
    surge: 'കുതിപ്പ്',
    allBasesBtn: 'എല്ലാ താവളങ്ങളും',
    dragHint: 'സൈന്യത്തെ അയക്കാൻ വലിക്കുക',
    strikePreview: (n: number) => `ആക്രമണം ${n}`,
    reinforcePreview: (n: number) => `+${n} സഹായം`,
    capturedPulse: 'പിടിച്ചെടുത്തു',
    lostPulse: 'നഷ്ടപ്പെട്ടു',
    campaignTitle: 'ഇന്ത്യൻ ഭൂപടം · 28 ഘട്ടങ്ങൾ',
    akhandAchieved: 'അഖണ്ഡ ഭാരതം നേടി!',
    unlockAll: 'എല്ലാം തുറക്കുക',
    standardLock: 'സാധാരണ ക്രമം',
    utTag: 'കേന്ദ്രഭരണ പ്രദേശം',
    utDesc: 'കേന്ദ്രഭരണ പ്രദേശം (പ്രത്യേക മേഖല)',
    districtsLabel: (n: number) => `${n} ജില്ലകൾ`,
    legendConquered: 'നേടിയ സംസ്ഥാനം',
    legendActive: 'നിലവിലെ പോരാട്ടം',
    legendUnlocked: 'തുറന്ന സംസ്ഥാനം',
    legendUT: 'കേന്ദ്രഭരണ പ്രദേശം (8)',
    listHeaderLeft: '28 ഇന്ത്യൻ സംസ്ഥാനങ്ങൾ',
    listHeaderRight: 'തിരഞ്ഞെടുക്കുക',
    play: 'കളിക്കുക',
    endWon: 'നിങ്ങൾ ജയിച്ചു!',
    endLost: 'പരാജയപ്പെട്ടു',
    endPaused: 'കളി നിർത്തിവച്ചു',
    endRoundTitle: (teams: number) => `${teams} ടീമുകളുടെ ഘട്ടം വിജയിച്ചു!`,
    endAkhand: 'അഖണ്ഡ ഭാരത വിജയം!',
    endWonDesc: (name: string) => `${name} പൂർണ്ണമായും നിങ്ങളുടെ നിയന്ത്രണത്തിലായി. അടുത്ത സംസ്ഥാനത്തേക്ക് മുന്നേറാം.`,
    endLostDesc: (name: string) => `${name} പോരാട്ടത്തിൽ ശത്രുക്കൾ മുന്നേറി. വീണ്ടും ശ്രമിക്കൂ.`,
    endPausedDesc: 'സൈന്യം കാത്തിരിക്കുന്നു. തയ്യാറാകുമ്പോൾ തുടരാം.',
    endRoundDesc: (modeName: string, teams: number, nextTeams: number | null) =>
      nextTeams
        ? `${modeName} മോഡിലെ ${teams} ടീമുകളുള്ള 28 സംസ്ഥാനങ്ങളും നിങ്ങൾ കീഴടക്കി! ഇനി ${nextTeams} ടീമുകളുള്ള അടുത്ത പോരാട്ടം തുറന്നു.`
        : `${modeName} മോഡിലെ 7 ടീമുകളുള്ള 28 സംസ്ഥാനങ്ങളും നിങ്ങൾ കീഴടക്കി! അടുത്ത കഠിന മോഡിലേക്ക് മുന്നേറാം.`,
    endAkhandDesc: 'എല്ലാ മോഡുകളിലെയും 28 ഇന്ത്യൻ സംസ്ഥാനങ്ങളും നിങ്ങളുടെ നേതൃത്വത്തിൽ ഒന്നിച്ചു!',
    nextRoundBtn: (nextTeams: number) => `അടുത്തത്: ${nextTeams} ടീമുകൾ`,
    nextModeBtn: (nextModeName: string) => `അടുത്ത മോഡ്: ${nextModeName}`,
    statTime: 'സമയം',
    statCaptures: 'പിടിച്ചടക്കിയവ',
    statSent: 'അയച്ച സൈന്യം',
    nextLevel: 'അടുത്ത ഘട്ടം',
    retryLevel: 'വീണ്ടും ശ്രമിക്കുക',
    replayLevel: 'വീണ്ടും കളിക്കുക',
    resumeBattle: 'കളി തുടരുക',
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
    teamsTitle: 'ടീമുകൾ (ശത്രുക്കൾ):',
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
    scoringNote: 'സംസ്ഥാനം കീഴടക്കുമ്പോൾ മോഡും ടീമുകളും അനുസരിച്ച് മാർക്ക് ലഭിക്കും.',
  },
  en: {
    brand: 'Bharat Conquest',
    conqueredProgress: (n: number) => `${n} / 28 States Conquered`,
    heroKicker: 'Classic Real-Time Strategy · 28 Indian States Campaign',
    heroTitle: 'Unify Every District Across All Twenty-Eight States',
    heroDesc:
      'Command regional garrisons across real Indian state maps. Dispatch half your forces with a single drag, battle from 2 up to 7 teams, and conquer from Goa to Uttar Pradesh.',
    continueLevel: (lvl: number, name: string) => `Continue · Level ${lvl}: ${name}`,
    startLevel: (lvl: number, name: string) => `Start Campaign · Level ${lvl}: ${name}`,
    allStatesBtn: 'All 28 States Map',
    rulesTitle: 'Battlefield Rules',
    rule1Title: '01. Drag to Dispatch 50%',
    rule1Desc:
      'Drag from any owned outpost to a neutral or rival district to march half of your current garrison.',
    rule2Title: '02. Multi-Base Strike Chains',
    rule2Desc:
      'Sweep across multiple friendly outposts or tap "All Bases" to launch a coordinated simultaneous assault.',
    rule3Title: '03. Escalating Teams Progression',
    rule3Desc:
      'Start with 2 Teams (1 Rival). Clear all 28 states to unlock 3, 4, 5, 6, and 7 Teams across Beginner to Hard modes.',
    footerLeft: 'Mouse & Touch Drag Supported · Spacebar for Surge',
    footerRight: 'Official 28 States & 8 Union Territories Cartography',
    levelShort: (lvl: number, name: string) => `L${lvl}/28 · ${name}`,
    you: 'You',
    neutral: 'Neutral',
    rival: 'Rival',
    statesNav: 'States',
    pause: 'Pause',
    resume: 'Resume',
    restart: 'Restart',
    loadingMap: (name: string) => `Preparing ${name} Map...`,
    yourTerritory: 'Your Territory',
    rivalTerritory: 'Rival Force',
    neutralTerritory: 'Neutral',
    troopsCount: (n: number) => `${n} troops`,
    rivalEliminated: 'Rivals eliminated · Capture remaining neutral districts',
    surge: 'Surge',
    allBasesBtn: 'All Bases',
    dragHint: 'Drag to send 50% troops',
    strikePreview: (n: number) => `Strike ${n}`,
    reinforcePreview: (n: number) => `+${n} Reinforce`,
    capturedPulse: 'Captured',
    lostPulse: 'Lost',
    campaignTitle: 'All-India Campaign Map',
    akhandAchieved: 'Akhand Bharat Achieved',
    unlockAll: 'Unlock All 28',
    standardLock: 'Standard Lock',
    utTag: 'Union Territory',
    utDesc: 'Administered Union Territory (non-campaign region)',
    districtsLabel: (n: number) => `${n} Districts`,
    legendConquered: 'Conquered State',
    legendActive: 'Active Battle',
    legendUnlocked: 'Unlocked State',
    legendUT: 'Union Territory (8)',
    listHeaderLeft: '28 Official Indian States',
    listHeaderRight: 'Select to Deploy',
    play: 'Play',
    endWon: 'YOU WON',
    endLost: 'DEFEATED',
    endPaused: 'BATTLE PAUSED',
    endRoundTitle: (teams: number) => `${teams}-TEAM CAMPAIGN CLEARED!`,
    endAkhand: 'AKHAND BHARAT VICTORY',
    endWonDesc: (name: string) => `${name} is fully unified. Your garrisons stand ready for the next state.`,
    endLostDesc: (name: string) => `Rival forces overwhelmed your garrisons in ${name}. Regroup and strike again.`,
    endPausedDesc: 'Garrisons are holding position. Resume when ready.',
    endRoundDesc: (modeName: string, teams: number, nextTeams: number | null) =>
      nextTeams
        ? `You conquered all 28 states with ${teams} Teams in ${modeName} mode! ${nextTeams} Teams is now unlocked.`
        : `You conquered 7-Team mode across all 28 states in ${modeName}! Ready for the next difficulty mode.`,
    endAkhandDesc: 'All twenty-eight Indian States across the ultimate campaign have been unified under your command.',
    nextRoundBtn: (nextTeams: number) => `Next Round: ${nextTeams} Teams`,
    nextModeBtn: (nextModeName: string) => `Next Mode: ${nextModeName}`,
    statTime: 'Duration',
    statCaptures: 'Captures',
    statSent: 'Troops Sent',
    nextLevel: 'Next Level',
    retryLevel: 'Retry Level',
    replayLevel: 'Replay',
    resumeBattle: 'Resume Battle',
    viewUnifiedIndia: 'View Unified India',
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
    teamsTitle: 'Teams (Rivals):',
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
    profileLevelSummary: (lvl: number) => `Level ${lvl}/28`,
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
    resetProfileDesc: (name: string) => `Resets saved campaign progress for "${name}" back to Level 1.`,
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
    scoringNote: 'Points scale with each state conquered across higher difficulty modes and team counts.',
  },
} as const;

