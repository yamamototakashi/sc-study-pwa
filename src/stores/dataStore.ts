/**
 * Data Store - manages all static learning data
 */
import { create } from 'zustand';
import {
  ExamMeta,
  SyllabusMap,
  KnowledgeItem,
  TermCard,
  Question,
  ScenarioCase,
  WeakpointTag,
  GlossaryEntry,
  StudyPlan,
  VersionInfo,
} from '../types';

interface DataState {
  examMeta: ExamMeta | null;
  syllabusMap: SyllabusMap | null;
  knowledgeItems: KnowledgeItem[];
  termCards: TermCard[];
  questions: Question[];
  scenarioCases: ScenarioCase[];
  weakpointTags: WeakpointTag[];
  glossary: GlossaryEntry[];
  studyPlan: StudyPlan | null;
  versionInfo: VersionInfo | null;
  isLoading: boolean;
  isLoaded: boolean;
  loadError: string | null;

  loadAllData: () => Promise<void>;
  getQuestionById: (id: string) => Question | undefined;
  getScenarioById: (id: string) => ScenarioCase | undefined;
  getTermById: (id: string) => TermCard | undefined;
  getKnowledgeItemById: (id: string) => KnowledgeItem | undefined;
  getQuestionsByDomain: (domain: string) => Question[];
  getScenariosByDomain: (domain: string) => ScenarioCase[];
  getTermsByDomain: (domain: string) => TermCard[];
}

export const useDataStore = create<DataState>((set, get) => ({
  examMeta: null,
  syllabusMap: null,
  knowledgeItems: [],
  termCards: [],
  questions: [],
  scenarioCases: [],
  weakpointTags: [],
  glossary: [],
  studyPlan: null,
  versionInfo: null,
  isLoading: false,
  isLoaded: false,
  loadError: null,

  loadAllData: async () => {
    if (get().isLoaded || get().isLoading) return;
    set({ isLoading: true, loadError: null });

    try {
      const [
        examMeta,
        syllabusMap,
        knowledgeItems,
        termCards,
        questions,
        scenarioCases,
        weakpointTags,
        glossary,
        studyPlan,
        versionInfo,
      ] = await Promise.all([
        loadJson<ExamMeta>('exam_meta'),
        loadJson<SyllabusMap>('syllabus_map'),
        loadJson<KnowledgeItem[]>('knowledge_items'),
        loadJson<TermCard[]>('term_cards'),
        loadJson<Question[]>('question_bank'),
        loadJson<ScenarioCase[]>('scenario_cases'),
        loadJson<WeakpointTag[]>('weakpoint_tags'),
        loadJson<GlossaryEntry[]>('glossary'),
        loadJson<StudyPlan>('study_plan'),
        loadJson<VersionInfo>('version'),
      ]);

      set({
        examMeta,
        syllabusMap,
        knowledgeItems,
        termCards,
        questions,
        scenarioCases,
        weakpointTags,
        glossary,
        studyPlan,
        versionInfo,
        isLoading: false,
        isLoaded: true,
      });
    } catch (error) {
      set({
        isLoading: false,
        loadError: error instanceof Error ? error.message : 'データの読み込みに失敗しました',
      });
    }
  },

  getQuestionById: (id) => get().questions.find((q) => q.id === id),
  getScenarioById: (id) => get().scenarioCases.find((s) => s.id === id),
  getTermById: (id) => get().termCards.find((t) => t.id === id),
  getKnowledgeItemById: (id) => get().knowledgeItems.find((k) => k.id === id),
  getQuestionsByDomain: (domain) => get().questions.filter((q) => q.domain === domain),
  getScenariosByDomain: (domain) => get().scenarioCases.filter((s) => s.domain === domain),
  getTermsByDomain: (domain) => get().termCards.filter((t) => t.domain === domain),
}));

async function loadJson<T>(name: string): Promise<T> {
  const mod = await import(`../data/${name}.json`);
  return mod.default as T;
}
