import { DifficultyTier } from '../types/game';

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

export const UI_TEXT = {
  ml: {
    brand: 'ഭാരത വിജയം',
    conqueredProgress: (n: number) => `${n} / 28 സംസ്ഥാനങ്ങൾ നേടി`,
    heroKicker: 'ക്ലാസിക് സൈനിക തന്ത്രഗെയിം · 28 ഇന്ത്യൻ സംസ്ഥാനങ്ങൾ',
    heroTitle: 'ഇരുപത്തിയെട്ട് സംസ്ഥാനങ്ങളും ഒന്നിപ്പിക്കൂ',
    heroDesc:
      'ഇന്ത്യയിലെ സംസ്ഥാനങ്ങളുടെയും ജില്ലകളുടെയും യഥാർത്ഥ ഭൂപടത്തിൽ പട നയിക്കൂ. വിരൽ വലിച്ച് പകുതി സൈന്യത്തെ അയക്കൂ, പല താവളങ്ങളിൽ നിന്ന് ഒരുമിച്ച് ആക്രമിക്കൂ, ഗോവ മുതൽ ഉത്തർപ്രദേശ് വരെ വിജയം നേടൂ.',
    continueLevel: (lvl: number, name: string) => `തുടരുക · ഘട്ടം ${lvl}: ${name}`,
    startLevel: (lvl: number, name: string) => `കളി തുടങ്ങുക · ഘട്ടം ${lvl}: ${name}`,
    allStatesBtn: '28 സംസ്ഥാനങ്ങൾ',
    rulesTitle: 'കളിയുടെ നിയമങ്ങൾ',
    rule1Title: '01. വലിച്ച് സൈന്യത്തെ അയക്കുക (50%)',
    rule1Desc:
      'നിങ്ങളുടെ താവളത്തിൽ നിന്ന് മറ്റൊരു ജില്ലയിലേക്ക് വിരലോ മൗസോ വലിച്ചാൽ പകുതി സൈന്യം അങ്ങോട്ട് നീങ്ങും.',
    rule2Title: '02. പല താവളങ്ങളിൽ നിന്ന് ഒരുമിച്ച് ആക്രമണം',
    rule2Desc:
      'വിരൽ വിടുന്നതിന് മുമ്പ് നിങ്ങളുടെ മറ്റ് താവളങ്ങളിലൂടെയും കടന്നുപോയാൽ, എല്ലാ താവളങ്ങളിൽ നിന്നും ഒരുമിച്ച് ആക്രമിക്കാം.',
    rule3Title: '03. സൈനിക വളർച്ചയും പരിധിയും',
    rule3Desc:
      'പിടിച്ചെടുത്ത ഓരോ ജില്ലയിലും സെക്കൻഡിൽ +1 സൈനികൻ വീതം 65 വരെ വളരും. സഹായ സൈന്യത്തെ അയച്ച് 65-ന് മുകളിലും ശേഖരിക്കാം.',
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
    endAkhand: 'അഖണ്ഡ ഭാരത വിജയം!',
    endWonDesc: (name: string) => `${name} പൂർണ്ണമായും നിങ്ങളുടെ നിയന്ത്രണത്തിലായി. അടുത്ത സംസ്ഥാനത്തേക്ക് മുന്നേറാം.`,
    endLostDesc: (name: string) => `${name} പോരാട്ടത്തിൽ ശത്രുക്കൾ മുന്നേറി. വീണ്ടും ശ്രമിക്കൂ.`,
    endPausedDesc: 'സൈന്യം കാത്തിരിക്കുന്നു. തയ്യാറാകുമ്പോൾ തുടരാം.',
    endAkhandDesc: 'ഇരുപത്തിയെട്ട് ഇന്ത്യൻ സംസ്ഥാനങ്ങളും നിങ്ങളുടെ നേതൃത്വത്തിൽ ഒന്നിച്ചു!',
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
    rivalsCountLabel: (n: number) => (n === 1 ? '1 എതിരാളി' : `${n} എതിരാളികൾ`),
  },
  en: {
    brand: 'Bharat Conquest',
    conqueredProgress: (n: number) => `${n} / 28 States Conquered`,
    heroKicker: 'Classic Real-Time Strategy · 28 Indian States Campaign',
    heroTitle: 'Unify Every District Across All Twenty-Eight States',
    heroDesc:
      'Command regional garrisons across real Indian state and district maps. Dispatch half your forces with a single drag, chain multi-base strikes, and conquer from Goa to Uttar Pradesh.',
    continueLevel: (lvl: number, name: string) => `Continue · Level ${lvl}: ${name}`,
    startLevel: (lvl: number, name: string) => `Start Campaign · Level ${lvl}: ${name}`,
    allStatesBtn: 'All 28 States Map',
    rulesTitle: 'Battlefield Rules',
    rule1Title: '01. Drag to Dispatch 50%',
    rule1Desc:
      'Drag from any owned outpost to a neutral or rival district to march half of your current garrison.',
    rule2Title: '02. Multi-Base Strike Chains',
    rule2Desc:
      'Sweep across multiple friendly outposts before releasing to launch a coordinated simultaneous assault.',
    rule3Title: '03. Garrison Growth & Cap',
    rule3Desc:
      'Captured districts generate +1 troop/sec up to 65. Reinforce frontline forts above 65 to stockpile armies.',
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
    rivalEliminated: 'Rival eliminated · Capture remaining neutral districts',
    surge: 'Surge',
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
    endAkhand: 'AKHAND BHARAT VICTORY',
    endWonDesc: (name: string) => `${name} is fully unified. Your garrisons stand ready for the next state.`,
    endLostDesc: (name: string) => `Rival forces overwhelmed your garrisons in ${name}. Regroup and strike again.`,
    endPausedDesc: 'Garrisons are holding position. Resume when ready.',
    endAkhandDesc: 'All twenty-eight Indian States have been unified under your command.',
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
    rivalsCountLabel: (n: number) => (n === 1 ? '1 Rival' : `${n} Rivals`),
  },
} as const;
