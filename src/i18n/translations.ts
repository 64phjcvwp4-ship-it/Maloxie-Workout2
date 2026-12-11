export type SupportedLanguage = 'en' | 'fr' | 'es' | 'pt' | 'ja' | 'id';

export interface LanguageOption {
  code: SupportedLanguage;
  shortLabel: string;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', englishName: 'English' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', englishName: 'French' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'pt', shortLabel: 'PT', nativeName: 'Português', englishName: 'Portuguese' },
  { code: 'ja', shortLabel: 'JA', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'id', shortLabel: 'ID', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian' },
];

export interface TranslationSchema {
  nav: {
    dashboard: string;
    logger: string;
    progress: string;
    library: string;
    ai: string;
    logWorkout: string;
  };
  auth: {
    cloudSynced: string;
    syncingCloud: string;
    syncPaused: string;
    guestWorkspace: string;
    initializingWorkspace: string;
    retryCloudSync: string;
    retrySync: string;
    dismiss: string;
    signOut: string;
    signingOut: string;
    switchAccount: string;
    switchingAccount: string;
    signInWithGoogle: string;
    signingIn: string;
    staySignedInNote: string;
    signedInAs: string;
    continueAs: string;
    continueAsGuest: string;
    restoringSession: string;
  };
  cover: {
    fullscreen: string;
    exitFullscreen: string;
    headlineTop: string;
    headlineBottom: string;
    subtitle: string;
    cloudSyncLabel: string;
    guestSavesLocally: string;
    tapToReplay: string;
    pillar1Title: string;
    pillar1Desc: string;
    pillar2Title: string;
    pillar2Desc: string;
    pillar3Title: string;
    pillar3Desc: string;
    footerTagline: string;
    footerComponents: string;
  };
  workspace: {
    footerLocal: string;
    footerCloud: string;
    offlineBanner: string;
    languageLabel: string;
    chooseLanguage: string;
    supportButton: string;
    supportModalTitle: string;
    supportModalDesc: string;
    supportEmailAction: string;
    supportCopyEmail: string;
    supportCopied: string;
    supportClose: string;
  };
  pwa: {
    installApp: string;
    installAndroid: string;
    modalTitle: string;
    androidTab: string;
    iosTab: string;
    desktopTab: string;
    done: string;
    copyLink: string;
    linkCopied: string;
    openInBrowserTab: string;
    installAndroidNow: string;
    installDesktopApp: string;
  };
  dashboard: {
    kickerBase: string;
    deloadActive: string;
    accumulationPhase: string;
    welcomeBack: string;
    guestHeadline: string;
    emptySubtitle: string;
    askMaloxieAi: string;
    weeklyVolumeSummary: string;
    sessionsThisWeek: string;
    workingSets: string;
    vsLastWeek: string;
    monthlyProgress: string;
    sessions: string;
    monthlyTonnage: string;
    readinessDeload: string;
    deloadProtocol: string;
    highFatigue: string;
    readyToPush: string;
    sleep: string;
    energy: string;
    personalRecords: string;
    topTrackedLifts: string;
    noPrsYet: string;
    primaryGoal: string;
    setStrengthGoal: string;
    complete: string;
    target: string;
    exampleGoal: string;
    bodyweight: string;
    notLogged: string;
    crystalBall: string;
    askPromptPlaceholder: string;
    ask: string;
    analyticsOrbit: string;
    trainingGraphs: string;
    viewCharts: string;
    trainingFeed: string;
    recentSessions: string;
    openLogger: string;
    noWorkoutsYet: string;
    noWorkoutsDesc: string;
    logFirstWorkout: string;
    exercisesLabel: string;
    setsLabel: string;
  };
  logger: {
    editingSession: string;
    activeLogger: string;
    headline: string;
    restTimer: string;
    restComplete: string;
    pause: string;
    resume: string;
    reset: string;
    enableAlerts: string;
    alertsOn: string;
    muted: string;
    quickSplitSelector: string;
    loadTemplate: string;
    chooseTemplate: string;
    volumeCalculator: string;
    addToSession: string;
    workoutDate: string;
    workoutTitle: string;
    deload: string;
    energyLevel: string;
    sleepPrevNight: string;
    injuryPainNotes: string;
    warmupTracker: string;
    addWarmupPlaceholder: string;
    add: string;
    addSet: string;
    addExerciseFromLibrary: string;
    searchMovements: string;
    totalSessionVolume: string;
    workingSets: string;
    cancelEdit: string;
    savingSession: string;
    updateWorkout: string;
    saveUpdatePrs: string;
    sessionHistory: string;
    loggedWorkouts: string;
    filterHistory: string;
    noMatchingWorkouts: string;
    repeat: string;
    edit: string;
  };
  progress: {
    kicker: string;
    headline: string;
    deloadTracker: string;
    startDeload: string;
    endDeload: string;
    fatigueNominal: string;
    fatigueRecommended: string;
    deloadActiveNote: string;
    strengthProgress: string;
    overloadTracker: string;
    sessionComparison: string;
    weeklyVolumeSummary: string;
    monthlyProgressOverview: string;
    prTracker: string;
    bodyMeasurementsLog: string;
    logCheckIn: string;
    saving: string;
    injuryHistory: string;
  };
  library: {
    kicker: string;
    headline: string;
    goalsTab: string;
    templatesTab: string;
    libraryTab: string;
    remindersTab: string;
    createGoal: string;
    saveGoal: string;
    createTemplate: string;
    saveTemplate: string;
    startWorkout: string;
    addCustomExercise: string;
    searchExercises: string;
    viewHowTo: string;
    setupLabel: string;
    executionLabel: string;
    cuesLabel: string;
    referenceSheetLabel: string;
    closeGuide: string;
  };
  reminders: {
    title: string;
    statusActive: string;
    statusIosInstall: string;
    statusBlocked: string;
    statusLocalOnly: string;
    statusOff: string;
    enableBackgroundPush: string;
    enabling: string;
    testPush: string;
    testAlert: string;
    pausePush: string;
    newHabitReminder: string;
    reminderTitle: string;
    promptNote: string;
    timeOfDay: string;
    repeatDays: string;
    addReminder: string;
    active: string;
    paused: string;
  };
  ai: {
    kicker: string;
    headline: string;
    askCoachTab: string;
    programBuilderTab: string;
    askCrystalBallBtn: string;
    consulting: string;
    askPlaceholder: string;
    generateProgramBtn: string;
    generatingProgram: string;
    coachingLog: string;
    clickToPulse: string;
    readingHistory: string;
  };
  guides: {
    showGuide: string;
    hideGuide: string;
    newAthleteTitle: string;
    newAthleteDesc: string;
    rpeKicker: string;
    rpeTitle: string;
    rpeDesc: string;
    rpeLight: string;
    rpeModerate: string;
    rpeOptimal: string;
    rpeHeavy: string;
    rpeMax: string;
    rpeRirUnit: string;
    volumeKicker: string;
    volumeTitle: string;
    volumeDesc: string;
    deloadKicker: string;
    deloadTitle: string;
    deloadDesc: string;
    deloadWeekPrefix: string;
    deloadOverloadLabel: string;
    deloadLabel: string;
    deloadRecoveryLabel: string;
    measurementsKicker: string;
    measurementsTitle: string;
    measurementsDesc: string;
    goalsKicker: string;
    goalsTitle: string;
    goalsDesc: string;
    aiPushKicker: string;
    aiPushTitle: string;
    aiPushDesc: string;
    emptySessionTitle: string;
    emptySessionDesc: string;
    emptyRemindersTitle: string;
    emptyRemindersDesc: string;
    loadExampleReminders: string;
    loadStarterWarmup: string;
  };
}

const en: TranslationSchema = {
  nav: {
    dashboard: 'Dashboard',
    logger: 'Workout Log',
    progress: 'Progress',
    library: 'Library',
    ai: 'Maloxie AI',
    logWorkout: 'Log Workout',
  },
  auth: {
    cloudSynced: 'Cloud Synced',
    syncingCloud: 'Syncing to Cloud...',
    syncPaused: 'Sync Paused',
    guestWorkspace: 'Guest Workspace (Local Mode)',
    initializingWorkspace: 'Initializing Workspace...',
    retryCloudSync: 'Retry Cloud Sync',
    retrySync: 'Retry Sync',
    dismiss: 'Dismiss',
    signOut: 'Sign Out',
    signingOut: 'Signing out...',
    switchAccount: 'Switch Account',
    switchingAccount: 'Switching...',
    signInWithGoogle: 'Sign in with Google',
    signingIn: 'Signing in...',
    staySignedInNote: 'Sessions stay signed in automatically',
    signedInAs: 'Signed in as',
    continueAs: 'Continue as',
    continueAsGuest: 'Continue as Guest',
    restoringSession: 'Restoring your signed-in workspace...',
  },
  cover: {
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    headlineTop: 'Heavy iron,',
    headlineBottom: 'measured daily.',
    subtitle:
      'Sign in once to stay signed in and sync your working sets, RPE, rest timers, sleep, and body metrics across devices—or switch accounts anytime.',
    cloudSyncLabel: 'Cloud sync with Google',
    guestSavesLocally: 'Guest mode saves locally',
    tapToReplay: 'Tap emblem to pour again',
    pillar1Title: 'Set-by-set overload logging',
    pillar1Desc:
      'Track working sets, reps, RPE 1–10, rest timers with alerts, and previous-session deltas in real time.',
    pillar2Title: 'PR & readiness analytics',
    pillar2Desc:
      'Inspect weekly tonnage, Epley 1RM trends, sleep quality, and body metrics with offline local caching.',
    pillar3Title: 'Maloxie AI Crystal Ball',
    pillar3Desc:
      'Ask coaching questions grounded in your training history or build periodized multi-week and deload blocks.',
    footerTagline: 'Heavy iron, measured daily · Strength Log & AI Training Studio',
    footerComponents: 'Components from React Bits and React Drops',
  },
  workspace: {
    footerLocal: 'Maloxie Strength Log & AI Training Studio · Local Workspace',
    footerCloud: 'Maloxie Strength Log & AI Training Studio · Cloud Synced',
    offlineBanner: 'Offline Mode — Cached studio & local sync queue active',
    languageLabel: 'Language',
    chooseLanguage: 'Choose Language',
    supportButton: 'Support',
    supportModalTitle: 'Need Help or Found an Issue?',
    supportModalDesc:
      'If you experience any issues, bugs, or sign-in trouble, please contact us anytime at:',
    supportEmailAction: 'Email maloxieforge@gmail.com',
    supportCopyEmail: 'Copy Email',
    supportCopied: 'Copied!',
    supportClose: 'Close',
  },
  pwa: {
    installApp: 'Install App',
    installAndroid: 'Install (Android)',
    modalTitle: 'Install Maloxie on Your Device',
    androidTab: 'Android',
    iosTab: 'iPhone / iPad',
    desktopTab: 'Desktop',
    done: 'Done',
    copyLink: 'Copy Android Link',
    linkCopied: 'App Link Copied',
    openInBrowserTab: 'Open in Browser Tab',
    installAndroidNow: 'Install Android App Now',
    installDesktopApp: 'Install Desktop App',
  },
  dashboard: {
    kickerBase: 'Strength Intelligence & Training Studio',
    deloadActive: 'Deload Protocol Active',
    accumulationPhase: 'Accumulation Phase',
    welcomeBack: 'Welcome back',
    guestHeadline: 'Every set measured. Every overload earned.',
    emptySubtitle:
      'Log sets, reps, RPE, rest timers, sleep, and body measurements in one workspace—then consult the Maloxie Crystal Ball to build multi-week blocks and deloads.',
    askMaloxieAi: 'Ask Maloxie AI',
    weeklyVolumeSummary: '7-Day Volume Summary',
    sessionsThisWeek: 'sessions this week',
    workingSets: 'working sets',
    vsLastWeek: 'vs last week',
    monthlyProgress: 'Monthly Progress',
    sessions: 'sessions',
    monthlyTonnage: 'Monthly Tonnage',
    readinessDeload: 'Readiness & Deload',
    deloadProtocol: 'Deload Active',
    highFatigue: 'High Fatigue',
    readyToPush: 'Ready to Push',
    sleep: 'Sleep',
    energy: 'Energy',
    personalRecords: 'Personal Records',
    topTrackedLifts: 'Top Tracked Lifts',
    noPrsYet: 'Log exercises to automatically track best weight, reps, and estimated 1RM.',
    primaryGoal: 'Primary Goal',
    setStrengthGoal: 'Set a Strength Goal',
    complete: 'complete',
    target: 'Target',
    exampleGoal: 'Example: "Bench 100kg by March"',
    bodyweight: 'Bodyweight',
    notLogged: 'Not logged',
    crystalBall: 'Crystal Ball',
    askPromptPlaceholder: 'Ask about your program...',
    ask: 'Ask',
    analyticsOrbit: 'Analytics Orbit',
    trainingGraphs: 'Training Graphs & Charts',
    viewCharts: 'View Charts →',
    trainingFeed: 'Training Feed',
    recentSessions: 'Recent Sessions',
    openLogger: 'Open Logger',
    noWorkoutsYet: 'No workouts logged yet',
    noWorkoutsDesc:
      'Start with a Push, Pull, Legs, or Full Body template to track your sets, RPE, and progressive overload.',
    logFirstWorkout: 'Log First Workout',
    exercisesLabel: 'exercises',
    setsLabel: 'sets',
  },
  logger: {
    editingSession: 'Editing Logged Session',
    activeLogger: 'Active Workout Logger',
    headline: 'Log Sets, RPE & Progressive Overload',
    restTimer: 'Rest Timer',
    restComplete: 'Rest Complete!',
    pause: 'Pause',
    resume: 'Resume',
    reset: 'Reset',
    enableAlerts: 'Enable Alerts',
    alertsOn: 'Alerts On',
    muted: 'Muted',
    quickSplitSelector: 'Quick Split Selector',
    loadTemplate: 'Load Workout Template',
    chooseTemplate: 'Choose from',
    volumeCalculator: 'Volume Calculator',
    addToSession: 'Add to Session',
    workoutDate: 'Workout Date',
    workoutTitle: 'Workout Title',
    deload: 'Deload',
    energyLevel: 'Energy Level',
    sleepPrevNight: 'Sleep Previous Night (hrs / quality)',
    injuryPainNotes: 'Injury / Pain Notes',
    warmupTracker: 'Warm-up Tracker',
    addWarmupPlaceholder: 'Add warm-up item...',
    add: 'Add',
    addSet: 'Add Set',
    addExerciseFromLibrary: 'Add Exercise from Library',
    searchMovements: 'Search movements...',
    totalSessionVolume: 'Total Session Volume',
    workingSets: 'Working Sets',
    cancelEdit: 'Cancel Edit',
    savingSession: 'Saving Session...',
    updateWorkout: 'Update Workout',
    saveUpdatePrs: 'Save & Update PRs',
    sessionHistory: 'Session History',
    loggedWorkouts: 'Logged Workouts',
    filterHistory: 'Filter by title, date, or exercise...',
    noMatchingWorkouts: 'No matching workouts logged yet.',
    repeat: 'Repeat',
    edit: 'Edit',
  },
  progress: {
    kicker: 'Strength & Volume Analytics',
    headline: 'Progressive Overload, PRs & Body Metrics',
    deloadTracker: 'Deload Week Tracker',
    startDeload: 'Start Deload',
    endDeload: 'End Deload',
    fatigueNominal: 'Fatigue nominal',
    fatigueRecommended: 'Elevated fatigue detected — deload recommended',
    deloadActiveNote: 'Active: Target -40% volume & RPE 6–6.5',
    strengthProgress: 'Strength Progress Over Time',
    overloadTracker: 'Progressive Overload Tracker',
    sessionComparison: 'Current vs Previous Workout Comparison',
    weeklyVolumeSummary: 'Weekly Training Volume Summary',
    monthlyProgressOverview: 'Monthly Progress Overview',
    prTracker: 'Personal Records (PR) Tracker',
    bodyMeasurementsLog: 'Weight & Body Measurements Log',
    logCheckIn: 'Log Check-In',
    saving: 'Saving...',
    injuryHistory: 'Injury & Pain Notes History',
  },
  library: {
    kicker: 'Training System',
    headline: 'Goals, Exercise Library & Templates',
    goalsTab: 'Goals',
    templatesTab: 'Templates',
    libraryTab: 'Exercise Library',
    remindersTab: 'Reminders',
    createGoal: 'Create Training Goal',
    saveGoal: 'Save Goal',
    createTemplate: 'Create Workout Template',
    saveTemplate: 'Save Template',
    startWorkout: 'Start Workout',
    addCustomExercise: 'Add Custom Exercise',
    searchExercises: 'Search exercises...',
    viewHowTo: 'How to Perform',
    setupLabel: 'Setup',
    executionLabel: 'Execution',
    cuesLabel: 'Key Form Cues',
    referenceSheetLabel: 'Muscle Group Form Diagram',
    closeGuide: 'Close',
  },
  reminders: {
    title: 'Training & Habit Alerts',
    statusActive: 'Server Push Active',
    statusIosInstall: 'Add to Home Screen for Push',
    statusBlocked: 'Notifications Blocked',
    statusLocalOnly: 'Local Alerts Only',
    statusOff: 'Background Push Off',
    enableBackgroundPush: 'Enable Background Push',
    enabling: 'Enabling...',
    testPush: 'Test Push',
    testAlert: 'Test Alert',
    pausePush: 'Pause Push',
    newHabitReminder: 'New Habit Reminder',
    reminderTitle: 'Reminder Title',
    promptNote: 'Prompt Note',
    timeOfDay: 'Time of Day',
    repeatDays: 'Repeat Days',
    addReminder: 'Add Reminder',
    active: 'Active',
    paused: 'Paused',
  },
  ai: {
    kicker: 'Maloxie AI Oracle',
    headline: 'Ask the Crystal Ball or build a multi-week block',
    askCoachTab: 'Ask Training Coach',
    programBuilderTab: 'Multi-Week & Deload Builder',
    askCrystalBallBtn: 'Ask Crystal Ball',
    consulting: 'Consulting...',
    askPlaceholder: 'Ask about progressive overload, stalling lifts, recovery, or deload timing...',
    generateProgramBtn: 'Generate Multi-Week Program',
    generatingProgram: 'Generating Program...',
    coachingLog: 'Crystal Ball Coaching Log',
    clickToPulse: 'Click the Crystal Ball to pulse',
    readingHistory: 'Maloxie AI is reading your training history...',
  },
  guides: {
    showGuide: 'Show Visual Guide',
    hideGuide: 'Hide Visual Guide',
    newAthleteTitle: 'Visual Quick-Start Guide',
    newAthleteDesc: 'All fields start blank so you can enter your own lifts, readiness, goals, and measurements.',
    rpeKicker: 'Effort Scale (RPE 1–10)',
    rpeTitle: 'How to Rate RPE (Reps in Reserve)',
    rpeDesc: 'RPE measures how hard a set felt based on how many clean reps you still had left in the tank.',
    rpeLight: 'Warm-up / Deload',
    rpeModerate: 'Moderate',
    rpeOptimal: 'Target Working',
    rpeHeavy: 'Hard Top Set',
    rpeMax: 'Max Effort',
    rpeRirUnit: 'RIR',
    volumeKicker: 'Volume & 1RM Formula',
    volumeTitle: 'How Sets × Reps × Weight & Est. 1RM Work',
    volumeDesc: 'Multiply sets × reps × load to track total tonnage, while Estimated 1RM predicts your max single from submaximal working sets.',
    deloadKicker: 'Fatigue & Recovery Cycle',
    deloadTitle: 'When to Trigger a Deload Week',
    deloadDesc: 'After 3–6 weeks of pushing overload, drop volume by ~40% at RPE 6 for one week so joints recover and strength rebounds higher.',
    deloadWeekPrefix: 'W',
    deloadOverloadLabel: 'Overload (+Weight / Sets)',
    deloadLabel: 'Deload (-40% Vol · RPE 6)',
    deloadRecoveryLabel: 'Supercompensation',
    measurementsKicker: 'Tape Landmarks',
    measurementsTitle: 'Where to Measure Chest, Waist, Arms & Thighs',
    measurementsDesc: 'Measure at the same time each morning at the sternum (chest), navel (waist), mid-bicep (arm), and mid-thigh for consistent trends.',
    goalsKicker: 'Splits & Targets',
    goalsTitle: 'How Training Splits Feed Your Strength Goals',
    goalsDesc: 'Organize Push, Pull, and Lower sessions around your primary goal so every PR automatically moves your progress bar forward.',
    aiPushKicker: 'AI & Background Alerts',
    aiPushTitle: 'How Maloxie AI & Web Push Work Together',
    aiPushDesc: 'Your logged workouts feed the Crystal Ball coach and mesocycle builder, while Web Push delivers rest timers and habit alerts even when closed.',
    emptySessionTitle: 'Build your session from scratch',
    emptySessionDesc: 'Enter your session title, pick energy & sleep readiness, then add exercises from the library or select a quick split.',
    emptyRemindersTitle: 'No reminders scheduled yet',
    emptyRemindersDesc: 'Create a custom training or hydration alert with your own time and days, or load optional starter schedules below.',
    loadExampleReminders: 'Load Example Schedules',
    loadStarterWarmup: 'Load Starter Warm-up',
  },
};

const fr: TranslationSchema = {
  nav: {
    dashboard: 'Tableau de bord',
    logger: 'Séance',
    progress: 'Progrès',
    library: 'Bibliothèque',
    ai: 'Maloxie IA',
    logWorkout: 'Noter une séance',
  },
  auth: {
    cloudSynced: 'Synchronisé dans le cloud',
    syncingCloud: 'Synchronisation...',
    syncPaused: 'Synchronisation en pause',
    guestWorkspace: 'Espace Invité (Mode local)',
    initializingWorkspace: 'Initialisation...',
    retryCloudSync: 'Réessayer la sync',
    retrySync: 'Réessayer',
    dismiss: 'Fermer',
    signOut: 'Déconnexion',
    signingOut: 'Déconnexion...',
    switchAccount: 'Changer de compte',
    switchingAccount: 'Changement...',
    signInWithGoogle: 'Connexion avec Google',
    signingIn: 'Connexion...',
    staySignedInNote: 'La session reste connectée automatiquement',
    signedInAs: 'Connecté en tant que',
    continueAs: 'Continuer en tant que',
    continueAsGuest: 'Continuer en invité',
    restoringSession: 'Restauration de votre session...',
  },
  cover: {
    fullscreen: 'Plein écran',
    exitFullscreen: 'Quitter le plein écran',
    headlineTop: 'La fonte mesurée,',
    headlineBottom: 'chaque jour.',
    subtitle:
      'Connectez-vous une fois pour rester connecté et synchroniser séries, RPE, minuteurs de repos, sommeil et mesures sur tous vos appareils—ou changez de compte à tout moment.',
    cloudSyncLabel: 'Sync cloud avec Google',
    guestSavesLocally: 'Mode invité enregistré localement',
    tapToReplay: 'Touchez l’emblème pour rejouer',
    pillar1Title: 'Suivi de surcharge par série',
    pillar1Desc:
      'Enregistrez séries, répétitions, RPE 1–10, minuteurs de repos avec alertes et écarts avec la séance précédente.',
    pillar2Title: 'Records & analyse de récupération',
    pillar2Desc:
      'Consultez le tonnage hebdomadaire, le 1RM estimé, la qualité du sommeil et vos mesures avec cache hors ligne.',
    pillar3Title: 'Boule de Cristal Maloxie IA',
    pillar3Desc:
      'Posez des questions sur votre entraînement ou générez des cycles multi-semaines avec semaine de décharge.',
    footerTagline: 'La fonte mesurée chaque jour · Studio Force & IA Maloxie',
    footerComponents: 'Composants inspirés de React Bits et React Drops',
  },
  workspace: {
    footerLocal: 'Studio Force & IA Maloxie · Espace local',
    footerCloud: 'Studio Force & IA Maloxie · Synchronisé cloud',
    offlineBanner: 'Mode hors ligne — Cache local et file de sync actifs',
    languageLabel: 'Langue',
    chooseLanguage: 'Choisir la langue',
    supportButton: 'Support',
    supportModalTitle: 'Un problème ou une question ?',
    supportModalDesc:
      'Si vous rencontrez un bug, un problème de connexion ou toute autre difficulté, contactez-nous à :',
    supportEmailAction: 'Écrire à maloxieforge@gmail.com',
    supportCopyEmail: 'Copier l’e-mail',
    supportCopied: 'Copié !',
    supportClose: 'Fermer',
  },
  pwa: {
    installApp: 'Installer l’app',
    installAndroid: 'Installer (Android)',
    modalTitle: 'Installer Maloxie sur votre appareil',
    androidTab: 'Android',
    iosTab: 'iPhone / iPad',
    desktopTab: 'Ordinateur',
    done: 'Terminé',
    copyLink: 'Copier le lien Android',
    linkCopied: 'Lien copié',
    openInBrowserTab: 'Ouvrir dans le navigateur',
    installAndroidNow: 'Installer l’app Android',
    installDesktopApp: 'Installer l’app bureau',
  },
  dashboard: {
    kickerBase: 'Intelligence de Force & Studio d’Entraînement',
    deloadActive: 'Protocole de décharge actif',
    accumulationPhase: 'Phase d’accumulation',
    welcomeBack: 'Bon retour',
    guestHeadline: 'Chaque série mesurée. Chaque progrès mérité.',
    emptySubtitle:
      'Notez séries, répétitions, RPE, repos, sommeil et mensurations au même endroit, puis consultez Maloxie IA pour bâtir vos cycles.',
    askMaloxieAi: 'Demander à Maloxie IA',
    weeklyVolumeSummary: 'Volume sur 7 jours',
    sessionsThisWeek: 'séances cette semaine',
    workingSets: 'séries de travail',
    vsLastWeek: 'vs semaine passée',
    monthlyProgress: 'Progrès du mois',
    sessions: 'séances',
    monthlyTonnage: 'Tonnage mensuel',
    readinessDeload: 'Récupération & Décharge',
    deloadProtocol: 'Décharge active',
    highFatigue: 'Fatigue élevée',
    readyToPush: 'Prêt à pousser',
    sleep: 'Sommeil',
    energy: 'Énergie',
    personalRecords: 'Records personnels',
    topTrackedLifts: 'Meilleures performances',
    noPrsYet: 'Enregistrez vos exercices pour suivre automatiquement vos records et 1RM.',
    primaryGoal: 'Objectif principal',
    setStrengthGoal: 'Définir un objectif de force',
    complete: 'terminé',
    target: 'Cible',
    exampleGoal: 'Exemple : « Développé couché 100kg en mars »',
    bodyweight: 'Poids corporel',
    notLogged: 'Non enregistré',
    crystalBall: 'Boule de Cristal',
    askPromptPlaceholder: 'Posez une question sur votre programme...',
    ask: 'Demander',
    analyticsOrbit: 'Orbite Analytique',
    trainingGraphs: 'Graphiques d’entraînement',
    viewCharts: 'Voir les graphiques →',
    trainingFeed: 'Fil d’entraînement',
    recentSessions: 'Séances récentes',
    openLogger: 'Ouvrir le journal',
    noWorkoutsYet: 'Aucune séance enregistrée',
    noWorkoutsDesc:
      'Commencez avec un modèle Push, Pull, Legs ou Full Body pour suivre vos séries et votre surcharge.',
    logFirstWorkout: 'Noter la première séance',
    exercisesLabel: 'exercices',
    setsLabel: 'séries',
  },
  logger: {
    editingSession: 'Modification de la séance',
    activeLogger: 'Journal de séance actif',
    headline: 'Séries, RPE & Surcharge progressive',
    restTimer: 'Minuteur de repos',
    restComplete: 'Repos terminé !',
    pause: 'Pause',
    resume: 'Reprendre',
    reset: 'Réinit.',
    enableAlerts: 'Activer alertes',
    alertsOn: 'Alertes activées',
    muted: 'Muet',
    quickSplitSelector: 'Sélecteur rapide de split',
    loadTemplate: 'Charger un modèle',
    chooseTemplate: 'Choisir parmi',
    volumeCalculator: 'Calculateur de volume',
    addToSession: 'Ajouter à la séance',
    workoutDate: 'Date de séance',
    workoutTitle: 'Titre de la séance',
    deload: 'Décharge',
    energyLevel: 'Niveau d’énergie',
    sleepPrevNight: 'Sommeil veille (h / qualité)',
    injuryPainNotes: 'Notes douleurs / blessures',
    warmupTracker: 'Échauffement',
    addWarmupPlaceholder: 'Ajouter un échauffement...',
    add: 'Ajouter',
    addSet: 'Ajouter une série',
    addExerciseFromLibrary: 'Ajouter depuis la bibliothèque',
    searchMovements: 'Rechercher un mouvement...',
    totalSessionVolume: 'Volume total de séance',
    workingSets: 'Séries effectives',
    cancelEdit: 'Annuler',
    savingSession: 'Enregistrement...',
    updateWorkout: 'Mettre à jour',
    saveUpdatePrs: 'Enregistrer & Maj Records',
    sessionHistory: 'Historique des séances',
    loggedWorkouts: 'Séances enregistrées',
    filterHistory: 'Filtrer par titre, date ou exercice...',
    noMatchingWorkouts: 'Aucune séance correspondante.',
    repeat: 'Répéter',
    edit: 'Modifier',
  },
  progress: {
    kicker: 'Analytique de Force & Volume',
    headline: 'Surcharge progressive, Records & Mensurations',
    deloadTracker: 'Suivi semaine de décharge',
    startDeload: 'Démarrer décharge',
    endDeload: 'Fin de décharge',
    fatigueNominal: 'Fatigue normale',
    fatigueRecommended: 'Fatigue élevée détectée — décharge recommandée',
    deloadActiveNote: 'Actif : Volume -40% & RPE 6–6,5',
    strengthProgress: 'Progression de force',
    overloadTracker: 'Suivi de surcharge progressive',
    sessionComparison: 'Comparaison séance actuelle vs précédente',
    weeklyVolumeSummary: 'Volume hebdomadaire (6 semaines)',
    monthlyProgressOverview: 'Aperçu mensuel',
    prTracker: 'Tableau des records (PR)',
    bodyMeasurementsLog: 'Poids & Mensurations',
    logCheckIn: 'Enregistrer',
    saving: 'Enregistrement...',
    injuryHistory: 'Historique douleurs & récupération',
  },
  library: {
    kicker: 'Système d’entraînement',
    headline: 'Objectifs, Exercices & Modèles',
    goalsTab: 'Objectifs',
    templatesTab: 'Modèles',
    libraryTab: 'Bibliothèque',
    remindersTab: 'Rappels',
    createGoal: 'Créer un objectif',
    saveGoal: 'Enregistrer l’objectif',
    createTemplate: 'Créer un modèle',
    saveTemplate: 'Enregistrer le modèle',
    startWorkout: 'Lancer la séance',
    addCustomExercise: 'Ajouter un exercice',
    searchExercises: 'Rechercher des exercices...',
    viewHowTo: 'Voir la technique',
    setupLabel: 'Mise en place',
    executionLabel: 'Exécution',
    cuesLabel: 'Points clés',
    referenceSheetLabel: 'Schéma du groupe musculaire',
    closeGuide: 'Fermer',
  },
  reminders: {
    title: 'Alertes & Rappels d’habitudes',
    statusActive: 'Push serveur actif',
    statusIosInstall: 'Ajouter à l’écran d’accueil',
    statusBlocked: 'Notifications bloquées',
    statusLocalOnly: 'Alertes locales uniquement',
    statusOff: 'Push en arrière-plan désactivé',
    enableBackgroundPush: 'Activer le Push',
    enabling: 'Activation...',
    testPush: 'Tester le Push',
    testAlert: 'Tester l’alerte',
    pausePush: 'Mettre en pause',
    newHabitReminder: 'Nouveau rappel',
    reminderTitle: 'Titre du rappel',
    promptNote: 'Note de rappel',
    timeOfDay: 'Heure',
    repeatDays: 'Jours',
    addReminder: 'Ajouter le rappel',
    active: 'Actif',
    paused: 'En pause',
  },
  ai: {
    kicker: 'Oracle Maloxie IA',
    headline: 'Interrogez la Boule de Cristal ou générez un cycle',
    askCoachTab: 'Coach d’entraînement',
    programBuilderTab: 'Créateur de cycle & décharge',
    askCrystalBallBtn: 'Consulter l’Oracle',
    consulting: 'Analyse...',
    askPlaceholder: 'Posez une question sur votre progression, récupération ou décharge...',
    generateProgramBtn: 'Générer le programme',
    generatingProgram: 'Génération...',
    coachingLog: 'Journal du Coach IA',
    clickToPulse: 'Cliquez sur la sphère pour lancer l’onde',
    readingHistory: 'Maloxie IA analyse votre historique...',
  },
  guides: {
    showGuide: 'Afficher le guide visuel',
    hideGuide: 'Masquer le guide visuel',
    newAthleteTitle: 'Guide visuel de démarrage',
    newAthleteDesc: 'Tous les champs commencent vides pour que vous puissiez saisir vos propres charges, sommeil, objectifs et mesures.',
    rpeKicker: 'Échelle d’effort (RPE 1–10)',
    rpeTitle: 'Comment évaluer le RPE (Répétitions en réserve)',
    rpeDesc: 'Le RPE indique la difficulté d’une série selon le nombre de répétitions propres qu’il vous restait en réserve.',
    rpeLight: 'Échauffement / Deload',
    rpeModerate: 'Modéré',
    rpeOptimal: 'Zone de travail',
    rpeHeavy: 'Série intense',
    rpeMax: 'Effort maximal',
    rpeRirUnit: 'RIR',
    volumeKicker: 'Formule Volume & 1RM',
    volumeTitle: 'Calcul Séries × Répétitions × Charge & 1RM',
    volumeDesc: 'Multipliez séries × reps × charge pour suivre le tonnage total ; la 1RM estimée suit votre force maximale.',
    deloadKicker: 'Cycle Fatigue & Récupération',
    deloadTitle: 'Quand activer une semaine de Deload',
    deloadDesc: 'Après 3 à 6 semaines de surcharge progressive, réduisez le volume de ~40 % à RPE 6 pendant une semaine pour récupérer.',
    deloadWeekPrefix: 'S',
    deloadOverloadLabel: 'Surcharge (+Charge / Séries)',
    deloadLabel: 'Deload (-40% Vol · RPE 6)',
    deloadRecoveryLabel: 'Surcompensation',
    measurementsKicker: 'Repères de mesure',
    measurementsTitle: 'Où mesurer Poitrine, Taille, Bras et Cuisses',
    measurementsDesc: 'Prenez vos mesures à jeun au niveau du sternum (poitrine), du nombril (taille), du biceps et de la mi-cuisse.',
    goalsKicker: 'Splits & Objectifs',
    goalsTitle: 'Comment vos séances alimentent vos objectifs',
    goalsDesc: 'Reliez vos séances Push, Pull et Jambes à un objectif précis pour voir votre barre de progression avancer à chaque record.',
    aiPushKicker: 'IA & Alertes en arrière-plan',
    aiPushTitle: 'Fonctionnement de Maloxie IA et des notifications Push',
    aiPushDesc: 'Vos séances nourrissent le coach IA et les blocs d’entraînement, tandis que le Push envoie vos rappels même navigateur fermé.',
    emptySessionTitle: 'Créez votre séance sur mesure',
    emptySessionDesc: 'Saisissez le titre, votre niveau d’énergie et votre sommeil, puis ajoutez vos exercices ou choisissez un split.',
    emptyRemindersTitle: 'Aucun rappel planifié',
    emptyRemindersDesc: 'Créez une alerte d’entraînement ou d’hydratation à votre horaire, ou chargez des exemples ci-dessous.',
    loadExampleReminders: 'Charger des exemples',
    loadStarterWarmup: 'Charger un échauffement type',
  },
};

const es: TranslationSchema = {
  nav: {
    dashboard: 'Panel',
    logger: 'Registro',
    progress: 'Progreso',
    library: 'Biblioteca',
    ai: 'Maloxie IA',
    logWorkout: 'Registrar sesión',
  },
  auth: {
    cloudSynced: 'Sincronizado en la nube',
    syncingCloud: 'Sincronizando...',
    syncPaused: 'Sincronización pausada',
    guestWorkspace: 'Espacio de invitado (Modo local)',
    initializingWorkspace: 'Iniciando espacio...',
    retryCloudSync: 'Reintentar sync',
    retrySync: 'Reintentar',
    dismiss: 'Cerrar',
    signOut: 'Cerrar sesión',
    signingOut: 'Cerrando sesión...',
    switchAccount: 'Cambiar cuenta',
    switchingAccount: 'Cambiando...',
    signInWithGoogle: 'Iniciar con Google',
    signingIn: 'Iniciando...',
    staySignedInNote: 'La sesión se mantiene iniciada automáticamente',
    signedInAs: 'Conectado como',
    continueAs: 'Continuar como',
    continueAsGuest: 'Continuar como invitado',
    restoringSession: 'Restaurando tu cuenta...',
  },
  cover: {
    fullscreen: 'Pantalla completa',
    exitFullscreen: 'Salir de pantalla completa',
    headlineTop: 'Hierro pesado,',
    headlineBottom: 'medido a diario.',
    subtitle:
      'Inicia sesión una vez para mantener tu cuenta abierta y sincronizar series, RPE, descansos, sueño y medidas—o cambia de cuenta cuando quieras.',
    cloudSyncLabel: 'Sincronización con Google',
    guestSavesLocally: 'Modo invitado guardado localmente',
    tapToReplay: 'Toca el emblema para repetir',
    pillar1Title: 'Registro de sobrecarga por serie',
    pillar1Desc:
      'Controla series, repeticiones, RPE 1–10, temporizadores con alertas y comparación con sesiones previas.',
    pillar2Title: 'Récords y recuperación',
    pillar2Desc:
      'Analiza tonelaje semanal, 1RM estimado, calidad de sueño y medidas corporales incluso sin conexión.',
    pillar3Title: 'Bola de Cristal Maloxie IA',
    pillar3Desc:
      'Haz preguntas basadas en tu historial o crea bloques de entrenamiento de varias semanas con descarga.',
    footerTagline: 'Hierro pesado medido a diario · Estudio de Fuerza e IA Maloxie',
    footerComponents: 'Componentes de React Bits y React Drops',
  },
  workspace: {
    footerLocal: 'Estudio de Fuerza e IA Maloxie · Espacio local',
    footerCloud: 'Estudio de Fuerza e IA Maloxie · Sincronizado en la nube',
    offlineBanner: 'Modo sin conexión — Caché local y cola de sync activas',
    languageLabel: 'Idioma',
    chooseLanguage: 'Elegir idioma',
    supportButton: 'Soporte',
    supportModalTitle: '¿Necesitas ayuda o encontraste un fallo?',
    supportModalDesc:
      'Si tienes algún problema, error o dificultad con tu cuenta, contáctanos en:',
    supportEmailAction: 'Enviar correo a maloxieforge@gmail.com',
    supportCopyEmail: 'Copiar correo',
    supportCopied: '¡Copiado!',
    supportClose: 'Cerrar',
  },
  pwa: {
    installApp: 'Instalar app',
    installAndroid: 'Instalar (Android)',
    modalTitle: 'Instalar Maloxie en tu dispositivo',
    androidTab: 'Android',
    iosTab: 'iPhone / iPad',
    desktopTab: 'Escritorio',
    done: 'Listo',
    copyLink: 'Copiar enlace Android',
    linkCopied: 'Enlace copiado',
    openInBrowserTab: 'Abrir en navegador',
    installAndroidNow: 'Instalar app Android',
    installDesktopApp: 'Instalar en escritorio',
  },
  dashboard: {
    kickerBase: 'Inteligencia de Fuerza y Estudio de Entrenamiento',
    deloadActive: 'Protocolo de descarga activo',
    accumulationPhase: 'Fase de acumulación',
    welcomeBack: 'Bienvenido de nuevo',
    guestHeadline: 'Cada serie medida. Cada sobrecarga ganada.',
    emptySubtitle:
      'Registra series, repeticiones, RPE, descansos, sueño y medidas en un solo lugar, y consulta a Maloxie IA para crear ciclos semanales.',
    askMaloxieAi: 'Preguntar a Maloxie IA',
    weeklyVolumeSummary: 'Volumen de 7 días',
    sessionsThisWeek: 'sesiones esta semana',
    workingSets: 'series efectivas',
    vsLastWeek: 'vs semana pasada',
    monthlyProgress: 'Progreso mensual',
    sessions: 'sesiones',
    monthlyTonnage: 'Tonelaje mensual',
    readinessDeload: 'Preparación y Descarga',
    deloadProtocol: 'Descarga activa',
    highFatigue: 'Fatiga alta',
    readyToPush: 'Listo para empujar',
    sleep: 'Sueño',
    energy: 'Energía',
    personalRecords: 'Récords personales',
    topTrackedLifts: 'Mejores levantamientos',
    noPrsYet: 'Registra ejercicios para calcular automáticamente tus récords y 1RM.',
    primaryGoal: 'Objetivo principal',
    setStrengthGoal: 'Definir objetivo de fuerza',
    complete: 'completado',
    target: 'Meta',
    exampleGoal: 'Ejemplo: "Banca 100kg en marzo"',
    bodyweight: 'Peso corporal',
    notLogged: 'Sin registrar',
    crystalBall: 'Bola de Cristal',
    askPromptPlaceholder: 'Pregunta sobre tu rutina...',
    ask: 'Preguntar',
    analyticsOrbit: 'Órbita Analítica',
    trainingGraphs: 'Gráficos de entrenamiento',
    viewCharts: 'Ver gráficos →',
    trainingFeed: 'Actividad de entrenamiento',
    recentSessions: 'Sesiones recientes',
    openLogger: 'Abrir registro',
    noWorkoutsYet: 'Aún no hay entrenamientos',
    noWorkoutsDesc:
      'Comienza con una plantilla Push, Pull, Legs o Full Body para seguir tus series y progreso.',
    logFirstWorkout: 'Registrar primer entreno',
    exercisesLabel: 'ejercicios',
    setsLabel: 'series',
  },
  logger: {
    editingSession: 'Editando sesión guardada',
    activeLogger: 'Registro de entrenamiento activo',
    headline: 'Series, RPE y Sobrecarga progresiva',
    restTimer: 'Temporizador de descanso',
    restComplete: '¡Descanso terminado!',
    pause: 'Pausar',
    resume: 'Reanudar',
    reset: 'Reiniciar',
    enableAlerts: 'Activar alertas',
    alertsOn: 'Alertas activas',
    muted: 'Silenciado',
    quickSplitSelector: 'Selector rápido de rutina',
    loadTemplate: 'Cargar plantilla',
    chooseTemplate: 'Elegir entre',
    volumeCalculator: 'Calculadora de volumen',
    addToSession: 'Añadir a la sesión',
    workoutDate: 'Fecha',
    workoutTitle: 'Título de la sesión',
    deload: 'Descarga',
    energyLevel: 'Nivel de energía',
    sleepPrevNight: 'Sueño noche anterior (h / calidad)',
    injuryPainNotes: 'Notas de dolor o lesión',
    warmupTracker: 'Calentamiento',
    addWarmupPlaceholder: 'Añadir calentamiento...',
    add: 'Añadir',
    addSet: 'Añadir serie',
    addExerciseFromLibrary: 'Añadir desde biblioteca',
    searchMovements: 'Buscar ejercicios...',
    totalSessionVolume: 'Volumen total de sesión',
    workingSets: 'Series efectivas',
    cancelEdit: 'Cancelar',
    savingSession: 'Guardando...',
    updateWorkout: 'Actualizar sesión',
    saveUpdatePrs: 'Guardar y actualizar PRs',
    sessionHistory: 'Historial de sesiones',
    loggedWorkouts: 'Sesiones registradas',
    filterHistory: 'Filtrar por título, fecha o ejercicio...',
    noMatchingWorkouts: 'No hay sesiones registradas.',
    repeat: 'Repetir',
    edit: 'Editar',
  },
  progress: {
    kicker: 'Analítica de Fuerza y Volumen',
    headline: 'Sobrecarga progresiva, PRs y Medidas corporales',
    deloadTracker: 'Control de semana de descarga',
    startDeload: 'Iniciar descarga',
    endDeload: 'Finalizar descarga',
    fatigueNominal: 'Fatiga normal',
    fatigueRecommended: 'Fatiga elevada — se recomienda descarga',
    deloadActiveNote: 'Activo: -40% volumen y RPE 6–6.5',
    strengthProgress: 'Progreso de fuerza en el tiempo',
    overloadTracker: 'Seguimiento de sobrecarga progresiva',
    sessionComparison: 'Comparación sesión actual vs anterior',
    weeklyVolumeSummary: 'Resumen semanal de volumen',
    monthlyProgressOverview: 'Resumen mensual',
    prTracker: 'Tabla de Récords Personales (PR)',
    bodyMeasurementsLog: 'Registro de peso y medidas',
    logCheckIn: 'Guardar registro',
    saving: 'Guardando...',
    injuryHistory: 'Historial de lesiones y molestias',
  },
  library: {
    kicker: 'Sistema de entrenamiento',
    headline: 'Objetivos, Biblioteca y Plantillas',
    goalsTab: 'Objetivos',
    templatesTab: 'Plantillas',
    libraryTab: 'Ejercicios',
    remindersTab: 'Recordatorios',
    createGoal: 'Crear objetivo',
    saveGoal: 'Guardar objetivo',
    createTemplate: 'Crear plantilla',
    saveTemplate: 'Guardar plantilla',
    startWorkout: 'Iniciar entrenamiento',
    addCustomExercise: 'Añadir ejercicio',
    searchExercises: 'Buscar ejercicios...',
    viewHowTo: 'Cómo hacerlo',
    setupLabel: 'Posición inicial',
    executionLabel: 'Ejecución',
    cuesLabel: 'Claves técnicas',
    referenceSheetLabel: 'Referencia del grupo muscular',
    closeGuide: 'Cerrar',
  },
  reminders: {
    title: 'Alertas y Recordatorios de hábitos',
    statusActive: 'Push del servidor activo',
    statusIosInstall: 'Añadir a pantalla de inicio',
    statusBlocked: 'Notificaciones bloqueadas',
    statusLocalOnly: 'Solo alertas locales',
    statusOff: 'Push en segundo plano apagado',
    enableBackgroundPush: 'Activar Push en segundo plano',
    enabling: 'Activando...',
    testPush: 'Probar Push',
    testAlert: 'Probar alerta',
    pausePush: 'Pausar Push',
    newHabitReminder: 'Nuevo recordatorio',
    reminderTitle: 'Título',
    promptNote: 'Nota',
    timeOfDay: 'Hora',
    repeatDays: 'Días',
    addReminder: 'Añadir recordatorio',
    active: 'Activo',
    paused: 'Pausado',
  },
  ai: {
    kicker: 'Oráculo Maloxie IA',
    headline: 'Consulta a la Bola de Cristal o diseña un bloque',
    askCoachTab: 'Consultar al Coach',
    programBuilderTab: 'Creador de bloques y descarga',
    askCrystalBallBtn: 'Consultar Bola de Cristal',
    consulting: 'Consultando...',
    askPlaceholder: 'Pregunta sobre sobrecarga, estancamientos, recuperación o descarga...',
    generateProgramBtn: 'Generar programa',
    generatingProgram: 'Generando...',
    coachingLog: 'Registro del Coach IA',
    clickToPulse: 'Toca la esfera para pulsar',
    readingHistory: 'Maloxie IA está analizando tu historial...',
  },
  guides: {
    showGuide: 'Ver guía visual',
    hideGuide: 'Ocultar guía visual',
    newAthleteTitle: 'Guía visual de inicio rápido',
    newAthleteDesc: 'Todos los campos empiezan vacíos para que ingreses tus propios pesos, energía, metas y medidas.',
    rpeKicker: 'Escala de esfuerzo (RPE 1–10)',
    rpeTitle: 'Cómo medir el RPE (Repeticiones en reserva)',
    rpeDesc: 'El RPE mide qué tan dura fue una serie según cuántas repeticiones limpias te quedaban en reserva.',
    rpeLight: 'Calentamiento / Descarga',
    rpeModerate: 'Moderado',
    rpeOptimal: 'Trabajo óptimo',
    rpeHeavy: 'Serie pesada',
    rpeMax: 'Esfuerzo máximo',
    rpeRirUnit: 'RIR',
    volumeKicker: 'Fórmula de Volumen y 1RM',
    volumeTitle: 'Cómo funcionan Series × Reps × Peso y 1RM Est.',
    volumeDesc: 'Multiplica series × reps × peso para seguir tu tonelaje total, mientras el 1RM estimado predice tu fuerza máxima.',
    deloadKicker: 'Ciclo de fatiga y recuperación',
    deloadTitle: 'Cuándo activar una semana de descarga',
    deloadDesc: 'Tras 3–6 semanas de sobrecarga progresiva, reduce el volumen ~40% a RPE 6 durante una semana para recuperar y superar marcas.',
    deloadWeekPrefix: 'S',
    deloadOverloadLabel: 'Sobrecarga (+Peso / Series)',
    deloadLabel: 'Descarga (-40% Vol · RPE 6)',
    deloadRecoveryLabel: 'Supercompensación',
    measurementsKicker: 'Puntos de cinta',
    measurementsTitle: 'Dónde medir Pecho, Cintura, Brazos y Muslos',
    measurementsDesc: 'Mídete por la mañana en el esternón (pecho), ombligo (cintura), bíceps medio y muslo medio para mantener precisión.',
    goalsKicker: 'Splits y Metas',
    goalsTitle: 'Cómo tus rutinas impulsan tus objetivos',
    goalsDesc: 'Vincula sesiones Push, Pull y Pierna a una meta concreta para ver tu barra de progreso avanzar con cada récord.',
    aiPushKicker: 'IA y Alertas en segundo plano',
    aiPushTitle: 'Cómo colaboran Maloxie IA y las alertas Web Push',
    aiPushDesc: 'Tus entrenamientos alimentan al entrenador IA y al generador de bloques, y Web Push envía alertas incluso con la app cerrada.',
    emptySessionTitle: 'Arma tu sesión desde cero',
    emptySessionDesc: 'Escribe el título, elige tu nivel de energía y sueño, y añade ejercicios de la biblioteca o un split rápido.',
    emptyRemindersTitle: 'Aún no hay recordatorios',
    emptyRemindersDesc: 'Crea alertas personalizadas con tu horario y días preferidos, o carga ejemplos opcionales abajo.',
    loadExampleReminders: 'Cargar horarios de ejemplo',
    loadStarterWarmup: 'Cargar calentamiento base',
  },
};

const pt: TranslationSchema = {
  nav: {
    dashboard: 'Painel',
    logger: 'Treino',
    progress: 'Progresso',
    library: 'Biblioteca',
    ai: 'Maloxie IA',
    logWorkout: 'Registrar treino',
  },
  auth: {
    cloudSynced: 'Sincronizado na nuvem',
    syncingCloud: 'Sincronizando...',
    syncPaused: 'Sincronização pausada',
    guestWorkspace: 'Modo Convidado (Local)',
    initializingWorkspace: 'Iniciando...',
    retryCloudSync: 'Tentar sync novamente',
    retrySync: 'Tentar novamente',
    dismiss: 'Fechar',
    signOut: 'Sair',
    signingOut: 'Saindo...',
    switchAccount: 'Trocar de conta',
    switchingAccount: 'Trocando...',
    signInWithGoogle: 'Entrar com Google',
    signingIn: 'Entrando...',
    staySignedInNote: 'Sua sessão permanece conectada automaticamente',
    signedInAs: 'Conectado como',
    continueAs: 'Continuar como',
    continueAsGuest: 'Continuar como convidado',
    restoringSession: 'Restaurando sua conta...',
  },
  cover: {
    fullscreen: 'Tela cheia',
    exitFullscreen: 'Sair da tela cheia',
    headlineTop: 'Ferro pesado,',
    headlineBottom: 'medido todo dia.',
    subtitle:
      'Entre uma vez para permanecer conectado e sincronizar séries, RPE, descanso, sono e medidas entre dispositivos—ou troque de conta quando quiser.',
    cloudSyncLabel: 'Sincronização com Google',
    guestSavesLocally: 'Modo convidado salvo localmente',
    tapToReplay: 'Toque no emblema para repetir',
    pillar1Title: 'Registro de sobrecarga por série',
    pillar1Desc:
      'Acompanhe séries, repetições, RPE 1–10, cronômetro com alertas e comparação com o treino anterior.',
    pillar2Title: 'Recordes e recuperação',
    pillar2Desc:
      'Visualize tonelagem semanal, 1RM estimado, sono e medidas corporais com cache offline.',
    pillar3Title: 'Bola de Cristal Maloxie IA',
    pillar3Desc:
      'Tire dúvidas com base no seu histórico ou crie blocos de várias semanas com semana de deload.',
    footerTagline: 'Ferro pesado medido todo dia · Estúdio de Força & IA Maloxie',
    footerComponents: 'Componentes de React Bits e React Drops',
  },
  workspace: {
    footerLocal: 'Estúdio de Força & IA Maloxie · Modo Local',
    footerCloud: 'Estúdio de Força & IA Maloxie · Sincronizado na Nuvem',
    offlineBanner: 'Modo offline — Cache local e fila de sync ativos',
    languageLabel: 'Idioma',
    chooseLanguage: 'Escolher idioma',
    supportButton: 'Suporte',
    supportModalTitle: 'Precisa de ajuda ou encontrou algum erro?',
    supportModalDesc:
      'Se tiver qualquer problema, falha ou dúvida com a sua conta, entre em contato pelo e-mail:',
    supportEmailAction: 'Enviar e-mail para maloxieforge@gmail.com',
    supportCopyEmail: 'Copiar e-mail',
    supportCopied: 'Copiado!',
    supportClose: 'Fechar',
  },
  pwa: {
    installApp: 'Instalar app',
    installAndroid: 'Instalar (Android)',
    modalTitle: 'Instalar o Maloxie no dispositivo',
    androidTab: 'Android',
    iosTab: 'iPhone / iPad',
    desktopTab: 'Computador',
    done: 'Concluir',
    copyLink: 'Copiar link Android',
    linkCopied: 'Link copiado',
    openInBrowserTab: 'Abrir no navegador',
    installAndroidNow: 'Instalar app Android',
    installDesktopApp: 'Instalar no computador',
  },
  dashboard: {
    kickerBase: 'Inteligência de Força & Estúdio de Treino',
    deloadActive: 'Protocolo de Deload ativo',
    accumulationPhase: 'Fase de acumulação',
    welcomeBack: 'Bem-vindo de volta',
    guestHeadline: 'Cada série medida. Cada evolução conquistada.',
    emptySubtitle:
      'Registre séries, repetições, RPE, descanso, sono e medidas em um só lugar, e consulte a Maloxie IA para montar seus ciclos.',
    askMaloxieAi: 'Perguntar à Maloxie IA',
    weeklyVolumeSummary: 'Volume em 7 dias',
    sessionsThisWeek: 'treinos esta semana',
    workingSets: 'séries válidas',
    vsLastWeek: 'vs semana passada',
    monthlyProgress: 'Progresso mensal',
    sessions: 'treinos',
    monthlyTonnage: 'Tonelagem mensal',
    readinessDeload: 'Prontidão & Deload',
    deloadProtocol: 'Deload ativo',
    highFatigue: 'Fadiga alta',
    readyToPush: 'Pronto para treinar',
    sleep: 'Sono',
    energy: 'Energia',
    personalRecords: 'Recordes pessoais',
    topTrackedLifts: 'Melhores marcas',
    noPrsYet: 'Registre exercícios para acompanhar recordes e 1RM estimado automaticamente.',
    primaryGoal: 'Meta principal',
    setStrengthGoal: 'Definir meta de força',
    complete: 'concluído',
    target: 'Meta',
    exampleGoal: 'Exemplo: "Supino 100kg até março"',
    bodyweight: 'Peso corporal',
    notLogged: 'Não registrado',
    crystalBall: 'Bola de Cristal',
    askPromptPlaceholder: 'Pergunte sobre seu treino...',
    ask: 'Perguntar',
    analyticsOrbit: 'Órbita Analítica',
    trainingGraphs: 'Gráficos de treino',
    viewCharts: 'Ver gráficos →',
    trainingFeed: 'Histórico recente',
    recentSessions: 'Treinos recentes',
    openLogger: 'Abrir registro',
    noWorkoutsYet: 'Nenhum treino registrado',
    noWorkoutsDesc:
      'Comece com um modelo Push, Pull, Legs ou Full Body para acompanhar suas séries e evolução.',
    logFirstWorkout: 'Registrar primeiro treino',
    exercisesLabel: 'exercícios',
    setsLabel: 'séries',
  },
  logger: {
    editingSession: 'Editando treino salvo',
    activeLogger: 'Registro de treino ativo',
    headline: 'Séries, RPE e Sobrecarga progressiva',
    restTimer: 'Cronômetro de descanso',
    restComplete: 'Descanso concluído!',
    pause: 'Pausar',
    resume: 'Retomar',
    reset: 'Zerar',
    enableAlerts: 'Ativar alertas',
    alertsOn: 'Alertas ligados',
    muted: 'Silenciado',
    quickSplitSelector: 'Seletor rápido de divisão',
    loadTemplate: 'Carregar modelo',
    chooseTemplate: 'Escolher entre',
    volumeCalculator: 'Calculadora de volume',
    addToSession: 'Adicionar ao treino',
    workoutDate: 'Data do treino',
    workoutTitle: 'Título do treino',
    deload: 'Deload',
    energyLevel: 'Nível de energia',
    sleepPrevNight: 'Sono noite anterior (h / nota)',
    injuryPainNotes: 'Notas de dor ou lesão',
    warmupTracker: 'Aquecimento',
    addWarmupPlaceholder: 'Adicionar aquecimento...',
    add: 'Adicionar',
    addSet: 'Adicionar série',
    addExerciseFromLibrary: 'Adicionar da biblioteca',
    searchMovements: 'Buscar exercícios...',
    totalSessionVolume: 'Volume total do treino',
    workingSets: 'Séries válidas',
    cancelEdit: 'Cancelar',
    savingSession: 'Salvando...',
    updateWorkout: 'Atualizar treino',
    saveUpdatePrs: 'Salvar & Atualizar PRs',
    sessionHistory: 'Histórico de treinos',
    loggedWorkouts: 'Treinos salvos',
    filterHistory: 'Filtrar por título, data ou exercício...',
    noMatchingWorkouts: 'Nenhum treino encontrado.',
    repeat: 'Repetir',
    edit: 'Editar',
  },
  progress: {
    kicker: 'Analítica de Força & Volume',
    headline: 'Sobrecarga progressiva, PRs & Medidas',
    deloadTracker: 'Controle de semana de Deload',
    startDeload: 'Iniciar Deload',
    endDeload: 'Encerrar Deload',
    fatigueNominal: 'Fadiga normal',
    fatigueRecommended: 'Fadiga elevada — deload recomendado',
    deloadActiveNote: 'Ativo: -40% volume & RPE 6–6,5',
    strengthProgress: 'Evolução de força',
    overloadTracker: 'Rastreador de sobrecarga progressiva',
    sessionComparison: 'Comparação treino atual vs anterior',
    weeklyVolumeSummary: 'Resumo semanal de volume',
    monthlyProgressOverview: 'Visão geral mensal',
    prTracker: 'Tabela de Recordes (PR)',
    bodyMeasurementsLog: 'Peso & Medidas corporais',
    logCheckIn: 'Salvar medida',
    saving: 'Salvando...',
    injuryHistory: 'Histórico de dores e recuperação',
  },
  library: {
    kicker: 'Sistema de Treino',
    headline: 'Metas, Biblioteca e Modelos',
    goalsTab: 'Metas',
    templatesTab: 'Modelos',
    libraryTab: 'Exercícios',
    remindersTab: 'Lembretes',
    createGoal: 'Criar meta de treino',
    saveGoal: 'Salvar meta',
    createTemplate: 'Criar modelo de treino',
    saveTemplate: 'Salvar modelo',
    startWorkout: 'Iniciar treino',
    addCustomExercise: 'Adicionar exercício',
    searchExercises: 'Buscar exercícios...',
    viewHowTo: 'Como executar',
    setupLabel: 'Posição inicial',
    executionLabel: 'Execução',
    cuesLabel: 'Pontos de técnica',
    referenceSheetLabel: 'Guia visual do grupo muscular',
    closeGuide: 'Fechar',
  },
  reminders: {
    title: 'Alertas de Treino & Hábitos',
    statusActive: 'Push do servidor ativo',
    statusIosInstall: 'Adicionar à tela inicial',
    statusBlocked: 'Notificações bloqueadas',
    statusLocalOnly: 'Apenas alertas locais',
    statusOff: 'Push em segundo plano desligado',
    enableBackgroundPush: 'Ativar Push em segundo plano',
    enabling: 'Ativando...',
    testPush: 'Testar Push',
    testAlert: 'Testar alerta',
    pausePush: 'Pausar Push',
    newHabitReminder: 'Novo lembrete',
    reminderTitle: 'Título',
    promptNote: 'Nota',
    timeOfDay: 'Horário',
    repeatDays: 'Dias',
    addReminder: 'Adicionar lembrete',
    active: 'Ativo',
    paused: 'Pausado',
  },
  ai: {
    kicker: 'Oráculo Maloxie IA',
    headline: 'Consulte a Bola de Cristal ou monte um bloco',
    askCoachTab: 'Perguntar ao Coach',
    programBuilderTab: 'Criador de ciclos & deload',
    askCrystalBallBtn: 'Consultar Bola de Cristal',
    consulting: 'Consultando...',
    askPlaceholder: 'Pergunte sobre sobrecarga, estagnação, recuperação ou deload...',
    generateProgramBtn: 'Gerar programa',
    generatingProgram: 'Gerando...',
    coachingLog: 'Registro do Coach IA',
    clickToPulse: 'Clique na esfera para pulsar',
    readingHistory: 'Maloxie IA está lendo seu histórico...',
  },
  guides: {
    showGuide: 'Mostrar guia visual',
    hideGuide: 'Ocultar guia visual',
    newAthleteTitle: 'Guia visual de início rápido',
    newAthleteDesc: 'Todos os campos começam em branco para você inserir suas próprias cargas, energia, metas e medidas.',
    rpeKicker: 'Escala de esforço (RPE 1–10)',
    rpeTitle: 'Como avaliar o RPE (Repetições na reserva)',
    rpeDesc: 'O RPE indica o esforço de uma série com base em quantas repetições limpas ainda restavam no tanque.',
    rpeLight: 'Aquecimento / Deload',
    rpeModerate: 'Moderado',
    rpeOptimal: 'Zona ideal',
    rpeHeavy: 'Série pesada',
    rpeMax: 'Esforço máximo',
    rpeRirUnit: 'RIR',
    volumeKicker: 'Fórmula de Volume e 1RM',
    volumeTitle: 'Como funcionam Séries × Reps × Carga e 1RM Est.',
    volumeDesc: 'Multiplique séries × repetições × carga para acompanhar a tonelagem e estime sua carga máxima pela 1RM.',
    deloadKicker: 'Ciclo de fadiga e recuperação',
    deloadTitle: 'Quando ativar uma semana de Deload',
    deloadDesc: 'Após 3 a 6 semanas de sobrecarga progressiva, reduza o volume em ~40% com RPE 6 por uma semana para recuperar e evoluir.',
    deloadWeekPrefix: 'S',
    deloadOverloadLabel: 'Sobrecarga (+Carga / Séries)',
    deloadLabel: 'Deload (-40% Vol · RPE 6)',
    deloadRecoveryLabel: 'Supercompensação',
    measurementsKicker: 'Pontos de medição',
    measurementsTitle: 'Onde medir Peito, Cintura, Braços e Coxas',
    measurementsDesc: 'Meça em jejum no esterno (peito), umbigo (cintura), meio do bíceps e meio da coxa para manter consistência.',
    goalsKicker: 'Divisões e Metas',
    goalsTitle: 'Como suas divisões alimentam suas metas',
    goalsDesc: 'Organize treinos Push, Pull e Pernas em torno de um objetivo para acompanhar cada recorde na barra de progresso.',
    aiPushKicker: 'IA e Alertas em segundo plano',
    aiPushTitle: 'Como a Maloxie IA e o Web Push funcionam juntos',
    aiPushDesc: 'Seus registros orientam a Bola de Cristal e seus blocos, enquanto o Web Push envia alertas mesmo com o navegador fechado.',
    emptySessionTitle: 'Monte seu treino do zero',
    emptySessionDesc: 'Defina o título, registre energia e sono, e adicione exercícios da biblioteca ou escolha uma divisão rápida.',
    emptyRemindersTitle: 'Nenhum lembrete agendado',
    emptyRemindersDesc: 'Crie alertas com seus próprios horários e dias, ou carregue exemplos opcionais abaixo.',
    loadExampleReminders: 'Carregar horários de exemplo',
    loadStarterWarmup: 'Carregar aquecimento padrão',
  },
};

const ja: TranslationSchema = {
  nav: {
    dashboard: 'ダッシュボード',
    logger: '記録',
    progress: '進捗分析',
    library: 'ライブラリ',
    ai: 'Maloxie AI',
    logWorkout: 'ワークアウト記録',
  },
  auth: {
    cloudSynced: 'クラウド同期済み',
    syncingCloud: '同期中...',
    syncPaused: '同期一時停止',
    guestWorkspace: 'ゲストモード（ローカル保存）',
    initializingWorkspace: '初期化中...',
    retryCloudSync: '同期を再試行',
    retrySync: '再試行',
    dismiss: '閉じる',
    signOut: 'ログアウト',
    signingOut: 'ログアウト中...',
    switchAccount: 'アカウント切替',
    switchingAccount: '切替中...',
    signInWithGoogle: 'Googleでログイン',
    signingIn: 'ログイン中...',
    staySignedInNote: 'ログイン状態は自動で保持されます',
    signedInAs: 'ログイン中：',
    continueAs: '続ける：',
    continueAsGuest: 'ゲストとして続ける',
    restoringSession: 'アカウントを復元しています...',
  },
  cover: {
    fullscreen: '全画面',
    exitFullscreen: '全画面を終了',
    headlineTop: '重き鉄を、',
    headlineBottom: '日々計測する。',
    subtitle:
      '一度ログインすれば状態が自動で保持され、セット・RPE・休憩タイマー・睡眠・体組成を同期できます。いつでもアカウント切替も可能です。',
    cloudSyncLabel: 'Googleクラウド同期',
    guestSavesLocally: 'ゲストモードは端末に保存',
    tapToReplay: 'ロゴをタップして再生',
    pillar1Title: 'セット単位の漸進性過負荷記録',
    pillar1Desc:
      'セット数、レップ数、RPE 1〜10、アラート付き休憩タイマー、前回比較をリアルタイム記録。',
    pillar2Title: '自己ベスト＆コンディション分析',
    pillar2Desc:
      '週間総負荷量、推定1RM推移、睡眠の質、身体計測データをオフライン対応で管理。',
    pillar3Title: 'Maloxie AI クリスタルボール',
    pillar3Desc:
      'トレーニング履歴に基づいたコーチング相談や、ディロード週を含む数週間プログラムを作成。',
    footerTagline: '重き鉄を日々計測する · Maloxie 筋力ログ＆AIスタジオ',
    footerComponents: 'React Bits および React Drops のコンポーネントを使用',
  },
  workspace: {
    footerLocal: 'Maloxie 筋力ログ＆AIスタジオ · ローカルモード',
    footerCloud: 'Maloxie 筋力ログ＆AIスタジオ · クラウド同期済み',
    offlineBanner: 'オフラインモード — ローカルキャッシュと同期キューが有効です',
    languageLabel: '言語',
    chooseLanguage: '言語を選択',
    supportButton: 'サポート',
    supportModalTitle: 'お困りですか？不具合のご報告はこちら',
    supportModalDesc:
      '不具合やログインの問題などがある場合は、下記のメールアドレスまでご連絡ください：',
    supportEmailAction: 'maloxieforge@gmail.com にメールする',
    supportCopyEmail: 'メールをコピー',
    supportCopied: 'コピーしました！',
    supportClose: '閉じる',
  },
  pwa: {
    installApp: 'アプリをインストール',
    installAndroid: 'インストール (Android)',
    modalTitle: 'デバイスに Maloxie をインストール',
    androidTab: 'Android',
    iosTab: 'iPhone / iPad',
    desktopTab: 'デスクトップ',
    done: '完了',
    copyLink: 'Androidリンクをコピー',
    linkCopied: 'コピーしました',
    openInBrowserTab: 'ブラウザで開く',
    installAndroidNow: 'Androidアプリをインストール',
    installDesktopApp: 'デスクトップアプリをインストール',
  },
  dashboard: {
    kickerBase: 'ストレングス分析＆トレーニングスタジオ',
    deloadActive: 'ディロード週間実施中',
    accumulationPhase: '筋力蓄積フェーズ',
    welcomeBack: 'おかえりなさい',
    guestHeadline: '全セットを計測し、確かな成長を。',
    emptySubtitle:
      'セット、レップ、RPE、休憩タイマー、睡眠、身体計測を一つの場所で管理し、Maloxie AI で長期プログラムを構築しましょう。',
    askMaloxieAi: 'Maloxie AI に聞く',
    weeklyVolumeSummary: '7日間の総負荷量',
    sessionsThisWeek: '今週のセッション',
    workingSets: 'メインセット',
    vsLastWeek: '先週比',
    monthlyProgress: '今月の進捗',
    sessions: '回',
    monthlyTonnage: '月間総負荷量',
    readinessDeload: 'コンディション＆ディロード',
    deloadProtocol: 'ディロード中',
    highFatigue: '疲労蓄積注意',
    readyToPush: 'トレーニング準備完了',
    sleep: '睡眠',
    energy: '活力',
    personalRecords: '自己ベスト (PR)',
    topTrackedLifts: '上位記録種目',
    noPrsYet: '種目を記録すると最高重量・レップ・推定1RMが自動追跡されます。',
    primaryGoal: '現在の目標',
    setStrengthGoal: '筋力目標を設定',
    complete: '達成',
    target: '目標日',
    exampleGoal: '例：「3月までにベンチプレス100kg」',
    bodyweight: '体重',
    notLogged: '未記録',
    crystalBall: 'クリスタルボール',
    askPromptPlaceholder: 'メニューについて質問...',
    ask: '質問',
    analyticsOrbit: 'アナリティクス',
    trainingGraphs: 'トレーニンググラフ',
    viewCharts: 'グラフを見る →',
    trainingFeed: 'トレーニング履歴',
    recentSessions: '最近のセッション',
    openLogger: '記録を開く',
    noWorkoutsYet: 'まだ記録がありません',
    noWorkoutsDesc:
      'Push、Pull、Legs、全身テンプレートから開始してセットと漸進性過負荷を記録しましょう。',
    logFirstWorkout: '最初の記録を作成',
    exercisesLabel: '種目',
    setsLabel: 'セット',
  },
  logger: {
    editingSession: '保存済みセッションを編集',
    activeLogger: 'ワークアウト記録',
    headline: 'セット・RPE・漸進性過負荷を記録',
    restTimer: '休憩タイマー',
    restComplete: '休憩終了！',
    pause: '一時停止',
    resume: '再開',
    reset: 'リセット',
    enableAlerts: '通知を有効化',
    alertsOn: '通知オン',
    muted: '消音中',
    quickSplitSelector: 'スプリット選択',
    loadTemplate: 'テンプレート読み込み',
    chooseTemplate: 'テンプレートから選択',
    volumeCalculator: 'ボリューム計算機',
    addToSession: '種目に追加',
    workoutDate: '実施日',
    workoutTitle: 'タイトル',
    deload: 'ディロード',
    energyLevel: 'エネルギー',
    sleepPrevNight: '前夜の睡眠（時間 / 質）',
    injuryPainNotes: '痛み・怪我メモ',
    warmupTracker: 'ウォームアップ',
    addWarmupPlaceholder: '項目を追加...',
    add: '追加',
    addSet: 'セットを追加',
    addExerciseFromLibrary: 'ライブラリから種目を追加',
    searchMovements: '種目を検索...',
    totalSessionVolume: '合計ボリューム',
    workingSets: '総セット数',
    cancelEdit: 'キャンセル',
    savingSession: '保存中...',
    updateWorkout: 'セッションを更新',
    saveUpdatePrs: '保存してPRを更新',
    sessionHistory: '履歴',
    loggedWorkouts: '記録済みワークアウト',
    filterHistory: 'タイトル・日付・種目で検索...',
    noMatchingWorkouts: '一致する記録がありません。',
    repeat: '複製',
    edit: '編集',
  },
  progress: {
    kicker: '筋力＆ボリューム分析',
    headline: '漸進性過負荷・PR・身体計測',
    deloadTracker: 'ディロード管理',
    startDeload: 'ディロード開始',
    endDeload: 'ディロード終了',
    fatigueNominal: '疲労度正常',
    fatigueRecommended: '高い疲労を検出 — ディロード推奨',
    deloadActiveNote: '実施中：ボリューム-40%・RPE 6〜6.5',
    strengthProgress: '筋力推移グラフ',
    overloadTracker: '漸進性過負荷トラッカー',
    sessionComparison: '今回と前回のワークアウト比較',
    weeklyVolumeSummary: '週間ボリューム推移',
    monthlyProgressOverview: '月間カレンダー概要',
    prTracker: '自己ベスト (PR) 一覧',
    bodyMeasurementsLog: '体重＆身体計測ログ',
    logCheckIn: '計測を保存',
    saving: '保存中...',
    injuryHistory: '痛み・回復メモ履歴',
  },
  library: {
    kicker: 'トレーニングシステム',
    headline: '目標・種目ライブラリ・テンプレート',
    goalsTab: '目標',
    templatesTab: 'テンプレート',
    libraryTab: '種目一覧',
    remindersTab: 'リマインダー',
    createGoal: 'トレーニング目標を作成',
    saveGoal: '目標を保存',
    createTemplate: 'テンプレートを作成',
    saveTemplate: 'テンプレートを保存',
    startWorkout: 'ワークアウト開始',
    addCustomExercise: 'カスタム種目を追加',
    searchExercises: '種目を検索...',
    viewHowTo: 'フォームを見る',
    setupLabel: 'セットアップ',
    executionLabel: '動作手順',
    cuesLabel: 'フォームのポイント',
    referenceSheetLabel: '部位別フォーム図解',
    closeGuide: '閉じる',
  },
  reminders: {
    title: 'トレーニング＆習慣リマインダー',
    statusActive: 'サーバーPush有効',
    statusIosInstall: 'ホーム画面に追加して有効化',
    statusBlocked: '通知がブロックされています',
    statusLocalOnly: 'ローカル通知のみ',
    statusOff: 'バックグラウンドPushオフ',
    enableBackgroundPush: 'バックグラウンドPushを有効化',
    enabling: '設定中...',
    testPush: 'テストPush送信',
    testAlert: 'テスト通知',
    pausePush: 'Pushを停止',
    newHabitReminder: '新しいリマインダー',
    reminderTitle: 'タイトル',
    promptNote: 'メモ',
    timeOfDay: '時刻',
    repeatDays: '曜日',
    addReminder: 'リマインダー追加',
    active: '有効',
    paused: '停止中',
  },
  ai: {
    kicker: 'Maloxie AI オラクル',
    headline: 'クリスタルボールに相談または週間プランを作成',
    askCoachTab: 'AIコーチに質問',
    programBuilderTab: '複数週＆ディロード作成',
    askCrystalBallBtn: 'AIに質問する',
    consulting: '分析中...',
    askPlaceholder: '漸進性過負荷、停滞打破、回復、ディロード時期について質問...',
    generateProgramBtn: 'プログラムを生成',
    generatingProgram: '生成中...',
    coachingLog: 'コーチングログ',
    clickToPulse: 'クリスタルボールをクリックして操作',
    readingHistory: 'トレーニング履歴を分析中...',
  },
  guides: {
    showGuide: 'ビジュアルガイドを表示',
    hideGuide: 'ビジュアルガイドを隠す',
    newAthleteTitle: 'ビジュアル・クイックスタートガイド',
    newAthleteDesc: 'すべての入力欄は空欄から始まります。ご自身の重量・体調・目標・体型データを直接ご入力ください。',
    rpeKicker: '主観的運動強度 (RPE 1–10)',
    rpeTitle: 'RPE（余力レップ数 RIR）の付け方',
    rpeDesc: 'あと何回正しいフォームで挙げられたか（RIR）を基準にセットの強度を記録します。',
    rpeLight: 'アップ / ディロード',
    rpeModerate: '中強度',
    rpeOptimal: '最適ゾーン',
    rpeHeavy: '高強度セット',
    rpeMax: '限界・最大負荷',
    rpeRirUnit: '余力',
    volumeKicker: 'ボリューム＆推定1RM式',
    volumeTitle: 'セット×レップ×重量と推定1RMの仕組み',
    volumeDesc: 'セット数×レップ数×重量で総負荷量を算出し、記録から推定最大挙上重量（1RM）を自動計算します。',
    deloadKicker: '疲労と回復サイクル',
    deloadTitle: 'ディロード週を入れるタイミング',
    deloadDesc: '3〜6週間の漸進性過負荷のあと、1週間だけボリュームを約40%減らしRPE 6で回復すると次の伸びに繋がります。',
    deloadWeekPrefix: 'W',
    deloadOverloadLabel: '過負荷期 (+重量 / セット)',
    deloadLabel: 'ディロード (-40%負荷 · RPE 6)',
    deloadRecoveryLabel: '超回復',
    measurementsKicker: 'メジャー計測位置',
    measurementsTitle: '胸囲・腹囲・腕・太ももの正確な測り方',
    measurementsDesc: '朝一番に胸骨ライン（胸）、へそ周り（腹囲）、上腕中央（腕）、太もも中央を同じ位置で計測してください。',
    goalsKicker: '分割メニューと目標',
    goalsTitle: '分割法（Split）と目標達成のつながり',
    goalsDesc: 'Push・Pull・Legsの各セッションが自動的にPRを集計し、目標達成バーを進めます。',
    aiPushKicker: 'AIコーチ＆バックグラウンド通知',
    aiPushTitle: 'Maloxie AIとWeb Push通知の連携',
    aiPushDesc: '記録データがAIの分析やプログラム生成に使われ、Web Pushが休憩や習慣リマインダーをバックグラウンドで届けます。',
    emptySessionTitle: 'ゼロからセッションを作成',
    emptySessionDesc: 'タイトル・エネルギー・睡眠を入力し、下のライブラリや分割メニューから種目を追加してください。',
    emptyRemindersTitle: 'リマインダーはまだありません',
    emptyRemindersDesc: '希望の時刻と曜日でカスタム通知を作成するか、下のサンプルを読み込んでカスタマイズできます。',
    loadExampleReminders: 'サンプル予定を読み込む',
    loadStarterWarmup: '基本ウォームアップを追加',
  },
};

const id: TranslationSchema = {
  nav: {
    dashboard: 'Dasbor',
    logger: 'Catat Latihan',
    progress: 'Progres',
    library: 'Pustaka',
    ai: 'Maloxie AI',
    logWorkout: 'Catat Latihan',
  },
  auth: {
    cloudSynced: 'Tersinkron ke Cloud',
    syncingCloud: 'Menyinkronkan...',
    syncPaused: 'Sinkronisasi Dijeda',
    guestWorkspace: 'Mode Tamu (Penyimpanan Lokal)',
    initializingWorkspace: 'Memuat Ruang Kerja...',
    retryCloudSync: 'Coba Sinkron Lagi',
    retrySync: 'Coba Lagi',
    dismiss: 'Tutup',
    signOut: 'Keluar',
    signingOut: 'Keluar...',
    switchAccount: 'Ganti Akun',
    switchingAccount: 'Mengganti...',
    signInWithGoogle: 'Masuk dengan Google',
    signingIn: 'Masuk...',
    staySignedInNote: 'Akun tetap masuk secara otomatis',
    signedInAs: 'Masuk sebagai',
    continueAs: 'Lanjutkan sebagai',
    continueAsGuest: 'Lanjutkan sebagai Tamu',
    restoringSession: 'Memulihkan akun Anda...',
  },
  cover: {
    fullscreen: 'Layar Penuh',
    exitFullscreen: 'Keluar Layar Penuh',
    headlineTop: 'Beban berat,',
    headlineBottom: 'terukur setiap hari.',
    subtitle:
      'Masuk sekali agar tetap masuk otomatis dan sinkronkan set, RPE, timer istirahat, tidur, serta ukuran tubuh di semua perangkat—atau ganti akun kapan saja.',
    cloudSyncLabel: 'Sinkronisasi cloud dengan Google',
    guestSavesLocally: 'Mode tamu tersimpan secara lokal',
    tapToReplay: 'Ketuk lambang untuk memutar ulang',
    pillar1Title: 'Pencatatan overload per set',
    pillar1Desc:
      'Catat set kerja, repetisi, RPE 1–10, timer istirahat dengan notifikasi, dan perbandingan sesi sebelumnya.',
    pillar2Title: 'Rekor Pribadi & Kesiapan',
    pillar2Desc:
      'Pantau tonase mingguan, estimasi 1RM, kualitas tidur, dan pengukuran tubuh dengan cache offline.',
    pillar3Title: 'Bola Kristal Maloxie AI',
    pillar3Desc:
      'Ajukan pertanyaan latihan berdasarkan riwayat Anda atau buat program multi-minggu lengkap dengan pekan deload.',
    footerTagline: 'Beban berat terukur setiap hari · Studio Latihan & AI Maloxie',
    footerComponents: 'Komponen dari React Bits dan React Drops',
  },
  workspace: {
    footerLocal: 'Studio Latihan & AI Maloxie · Mode Lokal',
    footerCloud: 'Studio Latihan & AI Maloxie · Tersinkron ke Cloud',
    offlineBanner: 'Mode Offline — Cache studio & antrean sinkronisasi lokal aktif',
    languageLabel: 'Bahasa',
    chooseLanguage: 'Pilih Bahasa',
    supportButton: 'Bantuan',
    supportModalTitle: 'Ada Kendala atau Masalah?',
    supportModalDesc:
      'Jika Anda mengalami kendala, bug, atau masalah akun, silakan hubungi kami di:',
    supportEmailAction: 'Email maloxieforge@gmail.com',
    supportCopyEmail: 'Salin Email',
    supportCopied: 'Tersalin!',
    supportClose: 'Tutup',
  },
  pwa: {
    installApp: 'Pasang Aplikasi',
    installAndroid: 'Pasang (Android)',
    modalTitle: 'Pasang Maloxie di Perangkat Anda',
    androidTab: 'Android',
    iosTab: 'iPhone / iPad',
    desktopTab: 'Desktop',
    done: 'Selesai',
    copyLink: 'Salin Tautan Android',
    linkCopied: 'Tautan Disalin',
    openInBrowserTab: 'Buka di Tab Browser',
    installAndroidNow: 'Pasang Aplikasi Android',
    installDesktopApp: 'Pasang Aplikasi Desktop',
  },
  dashboard: {
    kickerBase: 'Kecerdasan Kekuatan & Studio Latihan',
    deloadActive: 'Protokol Deload Aktif',
    accumulationPhase: 'Fase Akumulasi',
    welcomeBack: 'Selamat datang kembali',
    guestHeadline: 'Setiap set terukur. Setiap progres diraih.',
    emptySubtitle:
      'Catat set, repetisi, RPE, timer istirahat, tidur, dan ukuran tubuh dalam satu tempat—lalu konsultasikan dengan Maloxie AI.',
    askMaloxieAi: 'Tanya Maloxie AI',
    weeklyVolumeSummary: 'Ringkasan Volume 7 Hari',
    sessionsThisWeek: 'sesi minggu ini',
    workingSets: 'set kerja',
    vsLastWeek: 'vs minggu lalu',
    monthlyProgress: 'Progres Bulanan',
    sessions: 'sesi',
    monthlyTonnage: 'Tonase Bulanan',
    readinessDeload: 'Kesiapan & Deload',
    deloadProtocol: 'Deload Aktif',
    highFatigue: 'Kelelahan Tinggi',
    readyToPush: 'Siap Latihan Berat',
    sleep: 'Tidur',
    energy: 'Energi',
    personalRecords: 'Rekor Pribadi (PR)',
    topTrackedLifts: 'Angkatan Terbaik',
    noPrsYet: 'Catat latihan untuk melacak beban terbaik, repetisi, dan estimasi 1RM otomatis.',
    primaryGoal: 'Target Utama',
    setStrengthGoal: 'Tetapkan Target Kekuatan',
    complete: 'selesai',
    target: 'Target',
    exampleGoal: 'Contoh: "Bench 100kg bulan Maret"',
    bodyweight: 'Berat Badan',
    notLogged: 'Belum dicatat',
    crystalBall: 'Bola Kristal',
    askPromptPlaceholder: 'Tanya tentang program Anda...',
    ask: 'Tanya',
    analyticsOrbit: 'Orbit Analitik',
    trainingGraphs: 'Grafik & Bagan Latihan',
    viewCharts: 'Lihat Grafik →',
    trainingFeed: 'Riwayat Latihan',
    recentSessions: 'Sesi Terbaru',
    openLogger: 'Buka Pencatat',
    noWorkoutsYet: 'Belum ada latihan tercatat',
    noWorkoutsDesc:
      'Mulai dengan templat Push, Pull, Legs, atau Full Body untuk mencatat set dan progres Anda.',
    logFirstWorkout: 'Catat Latihan Pertama',
    exercisesLabel: 'gerakan',
    setsLabel: 'set',
  },
  logger: {
    editingSession: 'Mengedit Sesi Tersimpan',
    activeLogger: 'Pencatat Latihan Aktif',
    headline: 'Catat Set, RPE & Overload Progresif',
    restTimer: 'Timer Istirahat',
    restComplete: 'Istirahat Selesai!',
    pause: 'Jeda',
    resume: 'Lanjut',
    reset: 'Reset',
    enableAlerts: 'Aktifkan Notifikasi',
    alertsOn: 'Notifikasi Aktif',
    muted: 'Dibisukan',
    quickSplitSelector: 'Pemilih Split Cepat',
    loadTemplate: 'Muat Templat Latihan',
    chooseTemplate: 'Pilih dari',
    volumeCalculator: 'Kalkulator Volume',
    addToSession: 'Tambah ke Sesi',
    workoutDate: 'Tanggal Latihan',
    workoutTitle: 'Judul Latihan',
    deload: 'Deload',
    energyLevel: 'Tingkat Energi',
    sleepPrevNight: 'Tidur Malam Sebelumnya (jam / kualitas)',
    injuryPainNotes: 'Catatan Nyeri / Cedera',
    warmupTracker: 'Pemanasan',
    addWarmupPlaceholder: 'Tambah pemanasan...',
    add: 'Tambah',
    addSet: 'Tambah Set',
    addExerciseFromLibrary: 'Tambah Gerakan dari Pustaka',
    searchMovements: 'Cari gerakan...',
    totalSessionVolume: 'Total Volume Sesi',
    workingSets: 'Set Kerja',
    cancelEdit: 'Batal Edit',
    savingSession: 'Menyimpan...',
    updateWorkout: 'Perbarui Latihan',
    saveUpdatePrs: 'Simpan & Perbarui PR',
    sessionHistory: 'Riwayat Sesi',
    loggedWorkouts: 'Latihan Tercatat',
    filterHistory: 'Cari judul, tanggal, atau gerakan...',
    noMatchingWorkouts: 'Belum ada latihan yang cocok.',
    repeat: 'Ulangi',
    edit: 'Edit',
  },
  progress: {
    kicker: 'Analitik Kekuatan & Volume',
    headline: 'Overload Progresif, PR & Pengukuran Tubuh',
    deloadTracker: 'Pelacak Pekan Deload',
    startDeload: 'Mulai Deload',
    endDeload: 'Akhiri Deload',
    fatigueNominal: 'Kelelahan normal',
    fatigueRecommended: 'Kelelahan tinggi terdeteksi — deload disarankan',
    deloadActiveNote: 'Aktif: Target -40% volume & RPE 6–6,5',
    strengthProgress: 'Progres Kekuatan Seiring Waktu',
    overloadTracker: 'Pelacak Overload Progresif',
    sessionComparison: 'Perbandingan Sesi Saat Ini vs Sebelumnya',
    weeklyVolumeSummary: 'Ringkasan Volume Latihan Mingguan',
    monthlyProgressOverview: 'Ringkasan Progres Bulanan',
    prTracker: 'Daftar Rekor Pribadi (PR)',
    bodyMeasurementsLog: 'Catatan Berat & Ukuran Tubuh',
    logCheckIn: 'Simpan Catatan',
    saving: 'Menyimpan...',
    injuryHistory: 'Riwayat Nyeri & Pemulihan',
  },
  library: {
    kicker: 'Sistem Latihan',
    headline: 'Target, Pustaka Gerakan & Templat',
    goalsTab: 'Target',
    templatesTab: 'Templat',
    libraryTab: 'Pustaka Gerakan',
    remindersTab: 'Pengingat',
    createGoal: 'Buat Target Latihan',
    saveGoal: 'Simpan Target',
    createTemplate: 'Buat Templat Latihan',
    saveTemplate: 'Simpan Templat',
    startWorkout: 'Mulai Latihan',
    addCustomExercise: 'Tambah Gerakan Kustom',
    searchExercises: 'Cari gerakan...',
    viewHowTo: 'Cara Melakukan',
    setupLabel: 'Persiapan',
    executionLabel: 'Pelaksanaan',
    cuesLabel: 'Panduan Teknik',
    referenceSheetLabel: 'Diagram Bentuk Otot',
    closeGuide: 'Tutup',
  },
  reminders: {
    title: 'Notifikasi Latihan & Kebiasaan',
    statusActive: 'Push Server Aktif',
    statusIosInstall: 'Tambahkan ke Layar Utama',
    statusBlocked: 'Notifikasi Diblokir',
    statusLocalOnly: 'Hanya Peringatan Lokal',
    statusOff: 'Push Latar Mati',
    enableBackgroundPush: 'Aktifkan Push Latar',
    enabling: 'Mengaktifkan...',
    testPush: 'Uji Push',
    testAlert: 'Uji Notifikasi',
    pausePush: 'Jeda Push',
    newHabitReminder: 'Pengingat Kebiasaan Baru',
    reminderTitle: 'Judul Pengingat',
    promptNote: 'Catatan',
    timeOfDay: 'Waktu',
    repeatDays: 'Hari Ulang',
    addReminder: 'Tambah Pengingat',
    active: 'Aktif',
    paused: 'Dijeda',
  },
  ai: {
    kicker: 'Orakel Maloxie AI',
    headline: 'Tanya Bola Kristal atau buat program multi-minggu',
    askCoachTab: 'Tanya Pelatih AI',
    programBuilderTab: 'Pembuat Blok & Deload',
    askCrystalBallBtn: 'Tanya Bola Kristal',
    consulting: 'Menganalisis...',
    askPlaceholder: 'Tanya tentang progres beban, pemulihan, atau waktu deload...',
    generateProgramBtn: 'Buat Program Latihan',
    generatingProgram: 'Membuat Program...',
    coachingLog: 'Catatan Konsultasi AI',
    clickToPulse: 'Klik Bola Kristal untuk berdenyut',
    readingHistory: 'Maloxie AI sedang membaca riwayat latihan Anda...',
  },
  guides: {
    showGuide: 'Tampilkan Panduan Visual',
    hideGuide: 'Sembunyikan Panduan Visual',
    newAthleteTitle: 'Panduan Visual Mulai Cepat',
    newAthleteDesc: 'Semua kolom dimulai kosong agar Anda dapat mengisi beban, kesiapan, target, dan ukuran tubuh Anda sendiri.',
    rpeKicker: 'Skala Usaha (RPE 1–10)',
    rpeTitle: 'Cara Menilai RPE (Sisa Repetisi)',
    rpeDesc: 'RPE mengukur seberapa berat satu set berdasarkan berapa banyak repetisi bersih yang masih tersisa.',
    rpeLight: 'Pemanasan / Deload',
    rpeModerate: 'Sedang',
    rpeOptimal: 'Zona Kerja Optimal',
    rpeHeavy: 'Set Berat',
    rpeMax: 'Usaha Maksimal',
    rpeRirUnit: 'Sisa Rep',
    volumeKicker: 'Rumus Volume & 1RM',
    volumeTitle: 'Cara Kerja Set × Rep × Beban & Est. 1RM',
    volumeDesc: 'Kalikan set × repetisi × beban untuk melacak total tonase, sementara Est. 1RM memperkirakan angkatan maksimal Anda.',
    deloadKicker: 'Siklus Kelelahan & Pemulihan',
    deloadTitle: 'Kapan Mengambil Pekan Deload',
    deloadDesc: 'Setelah 3–6 minggu latihan progresif, turunkan volume ~40% di RPE 6 selama seminggu agar sendi pulih dan kekuatan meningkat.',
    deloadWeekPrefix: 'M',
    deloadOverloadLabel: 'Overload (+Beban / Set)',
    deloadLabel: 'Deload (-40% Vol · RPE 6)',
    deloadRecoveryLabel: 'Superkompensasi',
    measurementsKicker: 'Titik Ukur Pita',
    measurementsTitle: 'Cara Mengukur Dada, Pinggang, Lengan & Paha',
    measurementsDesc: 'Ukur setiap pagi di tulang dada, pusar (pinggang), tengah bisep, dan tengah paha untuk tren yang konsisten.',
    goalsKicker: 'Split & Target',
    goalsTitle: 'Bagaimana Jadwal Split Mendorong Target Anda',
    goalsDesc: 'Atur sesi Push, Pull, dan Kaki sesuai target utama Anda agar setiap rekor PR otomatis mengisi bilah progres.',
    aiPushKicker: 'AI & Notifikasi Latar',
    aiPushTitle: 'Cara Kerja Maloxie AI & Web Push',
    aiPushDesc: 'Catatan latihan Anda memberi data ke Bola Kristal dan pembuat blok, sementara Web Push mengirim pengingat walau browser ditutup.',
    emptySessionTitle: 'Susun sesi latihan Anda sendiri',
    emptySessionDesc: 'Isi judul latihan, energi & tidur, lalu tambahkan gerakan dari pustaka atau pilih split cepat.',
    emptyRemindersTitle: 'Belum ada pengingat terjadwal',
    emptyRemindersDesc: 'Buat jadwal pengingat latihan atau hidrasi dengan waktu pilihan Anda, atau muat contoh jadwal di bawah.',
    loadExampleReminders: 'Muat Contoh Jadwal',
    loadStarterWarmup: 'Muat Pemanasan Dasar',
  },
};

export const TRANSLATIONS: Record<SupportedLanguage, TranslationSchema> = {
  en,
  fr,
  es,
  pt,
  ja,
  id,
};
