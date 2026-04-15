/**
 * User Progress Store - manages user state with localStorage persistence
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  UserProgress,
  MasteryRecord,
  Badge,
  DailyRecord,
  SessionAnswer,
  RankInfo,
  StudySession,
  StudyMode,
} from '../types';
import {
  createInitialMasteryRecord,
  updateMasteryAfterReview,
  calculateSessionReward,
  getRankForXP,
} from '../engine';

const INITIAL_USER_PROGRESS: UserProgress = {
  user_id: 'local_user',
  rank: { level: 1, title: '見習いオペレーター', xp_for_next: 500 },
  xp: 0,
  coins: 0,
  badges: [],
  streak: { current: 0, longest: 0, last_study_date: null },
  daily_history: [],
  mastery_records: {},
  weakpoints: [],
  settings: {
    daily_question_count: 10,
    notification_enabled: false,
    theme: 'dark',
    sound_enabled: true,
  },
  onboarding_completed: false,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

interface UserState {
  progress: UserProgress;
  currentSession: StudySession | null;

  // Session management
  startSession: (mode: StudyMode, questionIds: string[]) => void;
  answerQuestion: (questionId: string, selectedChoiceId: string, correct: boolean, timeMs: number) => void;
  completeSession: () => { xpEarned: number; coinsEarned: number; newBadges: Badge[] };
  getCurrentQuestion: () => string | null;
  nextQuestion: () => boolean;

  // Progress
  getMasteryRecord: (itemId: string) => MasteryRecord;
  getWeakDomains: () => { domain: string; avgScore: number }[];
  getTodayRecord: () => DailyRecord | null;
  updateStreak: () => void;

  // Settings
  completeOnboarding: () => void;
  updateSettings: (settings: Partial<UserProgress['settings']>) => void;
  resetProgress: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      progress: INITIAL_USER_PROGRESS,
      currentSession: null,

      startSession: (mode, questionIds) => {
        set({
          currentSession: {
            mode,
            questions: questionIds,
            current_index: 0,
            answers: [],
            started_at: new Date().toISOString(),
            completed_at: null,
          },
        });
      },

      answerQuestion: (questionId, selectedChoiceId, correct, timeMs) => {
        const session = get().currentSession;
        if (!session) return;

        const answer: SessionAnswer = {
          question_id: questionId,
          selected_choice_id: selectedChoiceId,
          correct,
          time_ms: timeMs,
          answered_at: new Date().toISOString(),
        };

        // Update mastery record
        const progress = get().progress;
        const currentMastery =
          progress.mastery_records[questionId] ||
          createInitialMasteryRecord(questionId);

        const updatedMastery = updateMasteryAfterReview(currentMastery, {
          correct,
          responseTimeMs: timeMs,
          questionId,
        });

        set({
          currentSession: {
            ...session,
            answers: [...session.answers, answer],
          },
          progress: {
            ...progress,
            mastery_records: {
              ...progress.mastery_records,
              [questionId]: updatedMastery,
            },
            updated_at: new Date().toISOString(),
          },
        });
      },

      completeSession: () => {
        const session = get().currentSession;
        const progress = get().progress;
        if (!session) return { xpEarned: 0, coinsEarned: 0, newBadges: [] };

        // Calculate rewards
        const reward = calculateSessionReward(
          session.answers,
          progress.streak.current,
          progress.badges
        );

        // Update rank
        const newXP = progress.xp + reward.xpEarned;
        const newRank = getRankForXP(newXP);

        // Update daily record
        const today = new Date().toISOString().split('T')[0];
        const existingToday = progress.daily_history.find((d) => d.date === today);
        const correctCount = session.answers.filter((a) => a.correct).length;
        const totalTime = session.answers.reduce((sum, a) => sum + a.time_ms, 0);

        const todayRecord: DailyRecord = existingToday
          ? {
              ...existingToday,
              questions_answered: existingToday.questions_answered + session.answers.length,
              correct_count: existingToday.correct_count + correctCount,
              xp_earned: existingToday.xp_earned + reward.xpEarned,
              time_spent_seconds: existingToday.time_spent_seconds + Math.round(totalTime / 1000),
              domains_studied: [
                ...new Set([...existingToday.domains_studied]),
              ],
            }
          : {
              date: today,
              questions_answered: session.answers.length,
              correct_count: correctCount,
              xp_earned: reward.xpEarned,
              time_spent_seconds: Math.round(totalTime / 1000),
              domains_studied: [],
            };

        const dailyHistory = existingToday
          ? progress.daily_history.map((d) => (d.date === today ? todayRecord : d))
          : [...progress.daily_history, todayRecord];

        // Detect weakpoints from mastery records
        const weakpoints = detectWeakpoints(progress.mastery_records);

        set({
          currentSession: {
            ...session,
            completed_at: new Date().toISOString(),
          },
          progress: {
            ...progress,
            xp: newXP,
            coins: progress.coins + reward.coinsEarned,
            rank: newRank,
            badges: [...progress.badges, ...reward.newBadges],
            daily_history: dailyHistory.slice(-90), // Keep last 90 days
            weakpoints,
            updated_at: new Date().toISOString(),
          },
        });

        return {
          xpEarned: reward.xpEarned,
          coinsEarned: reward.coinsEarned,
          newBadges: reward.newBadges,
        };
      },

      getCurrentQuestion: () => {
        const session = get().currentSession;
        if (!session || session.current_index >= session.questions.length) return null;
        return session.questions[session.current_index];
      },

      nextQuestion: () => {
        const session = get().currentSession;
        if (!session) return false;
        const nextIndex = session.current_index + 1;
        if (nextIndex >= session.questions.length) return false;
        set({
          currentSession: { ...session, current_index: nextIndex },
        });
        return true;
      },

      getMasteryRecord: (itemId) => {
        return (
          get().progress.mastery_records[itemId] ||
          createInitialMasteryRecord(itemId)
        );
      },

      getWeakDomains: () => {
        const records = get().progress.mastery_records;
        const domainScores: Record<string, { total: number; count: number }> = {};

        for (const record of Object.values(records)) {
          const domain = record.item_id.split('_')[0]; // Simplified
          if (!domainScores[domain]) {
            domainScores[domain] = { total: 0, count: 0 };
          }
          domainScores[domain].total += record.score;
          domainScores[domain].count += 1;
        }

        return Object.entries(domainScores)
          .map(([domain, data]) => ({
            domain,
            avgScore: Math.round(data.total / data.count),
          }))
          .sort((a, b) => a.avgScore - b.avgScore);
      },

      getTodayRecord: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().progress.daily_history.find((d) => d.date === today) || null;
      },

      updateStreak: () => {
        const progress = get().progress;
        const today = new Date().toISOString().split('T')[0];
        const lastDate = progress.streak.last_study_date;

        if (lastDate === today) return; // Already studied today

        let newStreak = 1;
        if (lastDate) {
          const last = new Date(lastDate);
          const now = new Date(today);
          const diffDays = Math.round(
            (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
          );
          if (diffDays === 1) {
            newStreak = progress.streak.current + 1;
          }
        }

        set({
          progress: {
            ...progress,
            streak: {
              current: newStreak,
              longest: Math.max(newStreak, progress.streak.longest),
              last_study_date: today,
            },
            updated_at: new Date().toISOString(),
          },
        });
      },

      completeOnboarding: () => {
        set({
          progress: {
            ...get().progress,
            onboarding_completed: true,
            updated_at: new Date().toISOString(),
          },
        });
      },

      updateSettings: (settings) => {
        set({
          progress: {
            ...get().progress,
            settings: { ...get().progress.settings, ...settings },
            updated_at: new Date().toISOString(),
          },
        });
      },

      resetProgress: () => {
        set({
          progress: {
            ...INITIAL_USER_PROGRESS,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          currentSession: null,
        });
      },
    }),
    {
      name: 'sc-defense-lab-user',
      version: 1,
    }
  )
);

function detectWeakpoints(records: Record<string, MasteryRecord>): string[] {
  const tagCounts: Record<string, { wrong: number; total: number }> = {};

  for (const record of Object.values(records)) {
    if (record.wrong_count > 0) {
      const key = record.item_id;
      if (!tagCounts[key]) tagCounts[key] = { wrong: 0, total: 0 };
      tagCounts[key].wrong += record.wrong_count;
      tagCounts[key].total += record.correct_count + record.wrong_count;
    }
  }

  return Object.entries(tagCounts)
    .filter(([, data]) => data.total >= 2 && data.wrong / data.total > 0.4)
    .map(([tag]) => tag);
}
