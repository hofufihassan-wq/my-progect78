export type TechTrack = 'html' | 'css' | 'javascript' | 'vue'

export type CodeLanguage = 'html' | 'css' | 'javascript' | 'vue'

export type ThemeMode = 'dark' | 'light'

export type AccentPreset = 'electric' | 'purple' | 'cyan' | 'gold' | 'emerald'

export type EditorFontFamily = 'jetbrains' | 'consolas' | 'system'

export interface UserProfile {
  name: string
  experienceLevel: 'zero' | 'basics' | 'markup'
  knownTech: TechTrack[]
  goal: 'websites' | 'logic' | 'vue-apps' | 'projects'
  dailyMinutes: 15 | 30 | 60
  recommendedTrack: TechTrack
  onboardingCompleted: boolean
  createdAt: string
}

export interface UserSettings {
  theme: ThemeMode
  accent: AccentPreset
  uiScale: 'sm' | 'md' | 'lg'
  editorFontSize: number
  editorFontFamily: EditorFontFamily
  reduceMotion: boolean
  ambientMotion: boolean
  welcomeChime: boolean
  uiSounds: boolean
  soundVolume: number
  showLineNumbers: boolean
  focusMode: boolean
  simulatorSpeed: 'slow' | 'normal' | 'fast'
  sidebarCollapsed: boolean
}

export type MasteryStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_review' | 'mastered'

export interface LessonProgressRecord {
  lessonId: string
  read: boolean
  tried: boolean
  exercisePassed: boolean
  quizPassed: boolean
  attempts: number
  wrongAttempts: number
  needsReview: boolean
  lastVisitedAt: string
  completedAt?: string
  nextReviewAt?: string
  intervalDays?: number
}

export interface CodeLineExplanation {
  lineNumber: number
  code: string
  title: string
  summary: string
  tokens: {
    token: string
    role: string
    meaning: string
    termId?: string
  }[]
  whyNameOrPattern: string
  runtimeEffect: string
  whatIfChanged: string
  detectedLang?: CodeLanguage
  responsibilityBadge?: string
  scopeContext?: string
  primaryTermId?: string
  isEmpty?: boolean
}

export interface BehavioralCheck {
  id: string
  label: string
  kind: 'stdout_includes' | 'dom_exists' | 'dom_text' | 'css_applied' | 'vue_reactive' | 'regex_match' | 'js_eval'
  target?: string
  expected?: string
  hint: string
}

export interface LessonExercise {
  title: string
  prompt: string
  language: CodeLanguage
  starterCode: string
  solutionCode: string
  hints: string[]
  checks: BehavioralCheck[]
  explainMismatch?: string
}

export interface LessonQuizQuestion {
  id: string
  type: 'predict_output' | 'find_bug' | 'best_choice' | 'fill_blank' | 'order_lines'
  prompt: string
  codeSnippet?: string
  options?: string[]
  correctAnswer: string | string[]
  explanation: string
  wrongFeedback: Record<string, string>
}

export interface Lesson {
  id: string
  track: TechTrack
  order: number
  unitTitle: string
  title: string
  subtitle: string
  objective: string
  durationMinutes: number
  prerequisites: string[]
  concepts: string[]
  relatedTerms: string[]
  steps: {
    id: string
    title: string
    explanation: string
    keyPoint: string
    visualAnalogy?: string
  }[]
  exampleCode: string
  exampleLanguage: CodeLanguage
  exampleLines: CodeLineExplanation[]
  supportsStepTrace?: boolean
  comparisonExample?: {
    title: string
    leftLabel: string
    leftCode: string
    rightLabel: string
    rightCode: string
    takeaway: string
  }
  exercise: LessonExercise
  quiz: LessonQuizQuestion
}

export interface DictionaryTerm {
  id: string
  term: string
  arabicTitle: string
  phoneticArabic: string
  speechText?: string
  category: TechTrack
  kind: string
  aliases: string[]
  simpleDefinition: string
  technicalDefinition: string
  whenToUse: string
  whyUseIt: string
  syntax: string
  exampleLanguage: CodeLanguage
  exampleCode: string
  expectedOutput: string
  exampleBreakdown: string[]
  commonMistakes: string[]
  alternatives: string
  relatedIds: string[]
  lessonId?: string
  miniChallenge: {
    prompt: string
    options: string[]
    correctIndex: number
    explanation: string
  }
}

export interface TermReviewState {
  termId: string
  mastery: 'new' | 'learning' | 'mastered' | 'review'
  correctCount: number
  wrongCount: number
  lastReviewedAt?: string
  nextReviewAt?: string
  intervalDays: number
}

export interface ProjectStage {
  id: string
  order: number
  title: string
  conceptFocus: string
  whyHere: string
  projectBenefit: string
  language: CodeLanguage
  starterCode: string
  referenceCode: string
  previousSummary?: string
  hints: string[]
  checks: BehavioralCheck[]
  selfExplainPrompt: string
}

export interface ProjectDefinition {
  id: string
  title: string
  subtitle: string
  level: 'مبتدئ' | 'متوسط' | 'متقدم' | 'مشروع نهائي'
  techs: TechTrack[]
  description: string
  stages: ProjectStage[]
}

export interface DebugCase {
  id: string
  title: string
  track: TechTrack
  difficulty: 'أساسي' | 'متوسط' | 'متقدم'
  bugCategory: string
  scenario: string
  language: CodeLanguage
  brokenCode: string
  fixedCode: string
  englishError: string
  arabicErrorExplanation: string
  hints: string[]
  checks: BehavioralCheck[]
}

export interface ThinkingChallenge {
  id: string
  title: string
  track: TechTrack
  problemStatement: string
  analysisQuestions: {
    question: string
    options: string[]
    correctIndex: number
    feedback: string
  }[]
  algorithmStepsCorrect: string[]
  toolDecision: {
    prompt: string
    options: string[]
    correctIndex: number
    reason: string
  }
  starterCode: string
  solutionCode: string
  checks: BehavioralCheck[]
}

export interface TraceVariableChange {
  name: string
  previousValue: string | undefined
  value: string
  changed: boolean
  type: string
}

export interface ArrayVisualEvent {
  method: 'init' | 'push' | 'pop' | 'shift' | 'unshift' | 'filter' | 'map' | 'find' | 'forEach' | 'reduce' | 'return'
  targetName: string
  beforeItems: string[]
  afterItems: string[]
  itemChecks?: {
    item: string
    passed?: boolean
    transformed?: string
  }[]
  description: string
}

export interface ExecutionStep {
  stepIndex: number
  line: number
  statementSummary: string
  scopeName: string
  callStack: string[]
  conditionResult?: boolean
  loopIteration?: number
  variables: TraceVariableChange[]
  consoleOutput?: string
  arrayEvent?: ArrayVisualEvent
}

export interface TraceResult {
  supported: boolean
  unsupportedReason?: string
  steps: ExecutionStep[]
  finalConsole: string[]
  error?: {
    raw: string
    arabicExplanation: string
    line?: number
  }
  truncated?: boolean
}

export interface SandboxConsoleEntry {
  level: 'log' | 'info' | 'warn' | 'error'
  message: string
  arabicHint?: string
  timestamp: string
}

export interface AchievementBadge {
  id: string
  title: string
  description: string
  iconName: string
  unlocked: boolean
  unlockedAt?: string
  progressLabel: string
}

export interface PlatformBackupEnvelope {
  schemaVersion: 1
  app: 'madar-code'
  exportedAt: string
  payload: {
    profile: UserProfile
    settings: UserSettings
    lessons: Record<string, LessonProgressRecord>
    drafts: Record<string, string>
    favorites: string[]
    searchHistory: string[]
    termReviews: Record<string, TermReviewState>
    projectStagesCompleted: Record<string, string[]>
    projectExplanations: Record<string, string>
    debugSolvedIds: string[]
    thinkingSolvedIds: string[]
    achievementsUnlocked: Record<string, string>
  }
}
