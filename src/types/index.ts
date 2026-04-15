// ============================================================
// SC防衛ラボ - Core Type Definitions
// ============================================================

// --- Exam Metadata ---
export interface ExamMeta {
  exam_id: string;
  exam_name: string;
  exam_name_en: string;
  organizer: string;
  official_url: string;
  sections: ExamSection[];
  disclaimer: string;
  last_updated: string;
}

export interface ExamSection {
  id: string;
  name: string;
  description: string;
  duration_minutes: number;
  question_count: number;
  passing_criteria: string;
}

// --- Syllabus ---
export interface SyllabusMap {
  version: string;
  domains: SyllabusDomain[];
}

export interface SyllabusDomain {
  id: string;
  name: string;
  subdomains: SyllabusSubdomain[];
}

export interface SyllabusSubdomain {
  id: string;
  name: string;
  keywords: string[];
  representative_topics: string[];
}

// --- Knowledge Items ---
export interface KnowledgeItem {
  id: string;
  domain: string;
  subdomain: string;
  title: string;
  summary: string;
  explanation: string;
  why_important: string;
  common_mistake: string;
  related_terms: string[];
  related_questions: string[];
  difficulty: Difficulty;
  mastery_weight: number;
  updated_at: string;
}

// --- Term Cards ---
export interface TermCard {
  id: string;
  term: string;
  reading: string;
  domain: string;
  subdomain: string;
  short_definition: string;
  detailed_explanation: string;
  exam_tip: string;
  practical_meaning: string;
  related_terms: string[];
  difficulty: Difficulty;
  updated_at: string;
}

// --- Question Bank ---
export type QuestionType =
  | 'four_choice'
  | 'true_false'
  | 'matching'
  | 'classification'
  | 'fill_blank'
  | 'log_analysis'
  | 'ordering'
  | 'case_judgment'
  | 'reasoning'
  | 'related_terms';

export interface Choice {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  domain: string;
  subdomain: string;
  question: string;
  choices: Choice[];
  correct_choice_id: string;
  explanation: string;
  why_wrong_choices_are_wrong: Record<string, string>;
  difficulty: Difficulty;
  estimated_seconds: number;
  linked_knowledge_item_ids: string[];
  tags: string[];
  source_type: 'original' | 'inspired' | 'educational';
  updated_at: string;
}

// --- Scenario Cases ---
export type ScenarioType =
  | 'incident_response'
  | 'log_analysis'
  | 'architecture_review'
  | 'procedure_ordering'
  | 'design_judgment'
  | 'risk_assessment'
  | 'policy_evaluation'
  | 'forensics';

export interface ScenarioMaterial {
  type: 'text' | 'log' | 'diagram_description' | 'config' | 'policy';
  title: string;
  content: string;
}

export interface ScenarioCase {
  id: string;
  title: string;
  domain: string;
  description: string;
  materials: ScenarioMaterial[];
  choices: Choice[];
  correct_choice_id: string;
  explanation: string;
  reasoning_steps: string[];
  linked_knowledge_item_ids: string[];
  difficulty: Difficulty;
  scenario_type: ScenarioType;
  updated_at: string;
}

// --- Weakpoint Tags ---
export interface WeakpointTag {
  id: string;
  name: string;
  category: 'domain' | 'term' | 'attack' | 'perspective' | 'difficulty';
  description: string;
}

// --- Glossary ---
export interface GlossaryEntry {
  id: string;
  term: string;
  reading: string;
  definition: string;
  category: string;
}

// --- Study Plan ---
export interface StudyPlan {
  version: string;
  weekly_targets: WeeklyTarget[];
  milestones: Milestone[];
}

export interface WeeklyTarget {
  week: number;
  focus_domains: string[];
  am_questions_target: number;
  pm_cases_target: number;
  review_target: number;
}

export interface Milestone {
  id: string;
  name: string;
  criteria: string;
  reward: string;
}

// --- Version ---
export interface VersionInfo {
  app_version: string;
  data_version: string;
  last_data_update: string;
  changelog: ChangelogEntry[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}

// --- Difficulty ---
export type Difficulty = 1 | 2 | 3 | 4 | 5;

// --- Mastery ---
export type MasteryLevel =
  | 'unlearned'
  | 'learning'
  | 'needs_review'
  | 'retained'
  | 'practical'
  | 'pm_ready';

export interface MasteryRecord {
  item_id: string;
  level: MasteryLevel;
  score: number; // 0-100
  correct_count: number;
  wrong_count: number;
  streak: number;
  avg_response_time_ms: number;
  last_studied: string | null;
  next_review: string | null;
  srs_interval_days: number;
  srs_ease_factor: number;
  history: MasteryHistoryEntry[];
}

export interface MasteryHistoryEntry {
  date: string;
  correct: boolean;
  response_time_ms: number;
  question_id: string;
}

// --- User Progress ---
export interface UserProgress {
  user_id: string;
  rank: RankInfo;
  xp: number;
  coins: number;
  badges: Badge[];
  streak: StreakInfo;
  daily_history: DailyRecord[];
  mastery_records: Record<string, MasteryRecord>;
  weakpoints: string[];
  settings: UserSettings;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface RankInfo {
  level: number;
  title: string;
  xp_for_next: number;
}

export const RANKS: { level: number; title: string; xp_required: number; unlock_description: string }[] = [
  { level: 1, title: '見習いオペレーター', xp_required: 0, unlock_description: '学習開始' },
  { level: 2, title: '脆弱性ハンター', xp_required: 500, unlock_description: '午前問題50問クリア' },
  { level: 3, title: 'ログ解析員', xp_required: 1500, unlock_description: '午後ケース10件クリア' },
  { level: 4, title: 'インシデント対応担当', xp_required: 3000, unlock_description: '苦手克服モード解放' },
  { level: 5, title: 'CSIRTアナリスト', xp_required: 6000, unlock_description: '全分野学習開始' },
  { level: 6, title: 'セキュリティアーキテクト', xp_required: 10000, unlock_description: '実戦模試解放' },
  { level: 7, title: '支援士候補', xp_required: 16000, unlock_description: '総合演習解放' },
  { level: 8, title: '支援士マスター', xp_required: 25000, unlock_description: '全コンテンツ制覇' },
];

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned_at: string;
}

export interface StreakInfo {
  current: number;
  longest: number;
  last_study_date: string | null;
}

export interface DailyRecord {
  date: string;
  questions_answered: number;
  correct_count: number;
  xp_earned: number;
  time_spent_seconds: number;
  domains_studied: string[];
}

export interface UserSettings {
  daily_question_count: number;
  notification_enabled: boolean;
  theme: 'dark' | 'light' | 'auto';
  sound_enabled: boolean;
}

// --- Learning Stage ---
export type LearningStage =
  | 'know'        // 知る
  | 'distinguish' // 見分ける
  | 'compare'     // 比較する
  | 'judge'       // 判断する
  | 'explain';    // 説明できる

// --- Session Types ---
export type StudyMode = 'daily' | 'am_study' | 'pm_study' | 'weakpoint' | 'encyclopedia';

export interface StudySession {
  mode: StudyMode;
  questions: string[];
  current_index: number;
  answers: SessionAnswer[];
  started_at: string;
  completed_at: string | null;
}

export interface SessionAnswer {
  question_id: string;
  selected_choice_id: string;
  correct: boolean;
  time_ms: number;
  answered_at: string;
}

// --- Domain Constants ---
export const DOMAINS = [
  { id: 'network_security', name: 'ネットワークセキュリティ', icon: '🌐' },
  { id: 'web_security', name: 'Webセキュリティ', icon: '🔒' },
  { id: 'auth', name: '認証・認可', icon: '🔑' },
  { id: 'cryptography', name: '暗号', icon: '🔐' },
  { id: 'os_middleware', name: 'OS/ミドルウェア/エンドポイント', icon: '💻' },
  { id: 'malware', name: 'マルウェア', icon: '🦠' },
  { id: 'vulnerability', name: '脆弱性管理', icon: '🛡' },
  { id: 'secure_dev', name: 'セキュア開発', icon: '👨‍💻' },
  { id: 'log_siem', name: 'ログ監視/SIEM', icon: '📊' },
  { id: 'incident', name: 'インシデント対応', icon: '🚨' },
  { id: 'risk', name: 'リスクマネジメント', icon: '⚖' },
  { id: 'organization', name: '組織的対策', icon: '🏢' },
  { id: 'law_standard', name: '法令・ガイドライン・標準', icon: '📜' },
  { id: 'cloud', name: 'クラウドセキュリティ', icon: '☁' },
  { id: 'zero_trust', name: 'ゼロトラスト/ID管理', icon: '🎯' },
  { id: 'outsourcing', name: '委託先管理', icon: '🤝' },
  { id: 'bcp', name: '事業継続/バックアップ/復旧', icon: '🔄' },
  { id: 'pm_comprehensive', name: '午後シナリオ総合判断', icon: '📋' },
] as const;

export type DomainId = typeof DOMAINS[number]['id'];
