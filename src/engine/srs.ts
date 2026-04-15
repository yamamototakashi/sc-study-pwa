/**
 * Simplified Spaced Repetition System (SRS) Engine
 * Based on SM-2 algorithm with modifications for exam study
 */
import { MasteryRecord, MasteryLevel } from '../types';

const MIN_EASE_FACTOR = 1.3;
const DEFAULT_EASE_FACTOR = 2.5;
const MAX_INTERVAL_DAYS = 60;

export function createInitialMasteryRecord(itemId: string): MasteryRecord {
  return {
    item_id: itemId,
    level: 'unlearned',
    score: 0,
    correct_count: 0,
    wrong_count: 0,
    streak: 0,
    avg_response_time_ms: 0,
    last_studied: null,
    next_review: null,
    srs_interval_days: 0,
    srs_ease_factor: DEFAULT_EASE_FACTOR,
    history: [],
  };
}

export interface ReviewResult {
  correct: boolean;
  responseTimeMs: number;
  questionId: string;
}

/**
 * Update mastery record after a review
 * Quality: 0-5 (0=complete failure, 5=perfect response)
 */
export function updateMasteryAfterReview(
  record: MasteryRecord,
  result: ReviewResult
): MasteryRecord {
  const now = new Date().toISOString();
  const quality = calculateQuality(result);

  const newHistory = [
    ...record.history.slice(-49),
    {
      date: now,
      correct: result.correct,
      response_time_ms: result.responseTimeMs,
      question_id: result.questionId,
    },
  ];

  const newCorrectCount = record.correct_count + (result.correct ? 1 : 0);
  const newWrongCount = record.wrong_count + (result.correct ? 0 : 1);
  const newStreak = result.correct ? record.streak + 1 : 0;

  // Update average response time
  const totalResponses = newCorrectCount + newWrongCount;
  const newAvgTime =
    (record.avg_response_time_ms * (totalResponses - 1) + result.responseTimeMs) /
    totalResponses;

  // SM-2 ease factor update
  let newEaseFactor = record.srs_ease_factor;
  newEaseFactor =
    newEaseFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (newEaseFactor < MIN_EASE_FACTOR) newEaseFactor = MIN_EASE_FACTOR;

  // Interval calculation
  let newInterval: number;
  if (!result.correct) {
    newInterval = 0; // Reset on incorrect
  } else if (record.srs_interval_days === 0) {
    newInterval = 1;
  } else if (record.srs_interval_days === 1) {
    newInterval = 3;
  } else {
    newInterval = Math.min(
      Math.round(record.srs_interval_days * newEaseFactor),
      MAX_INTERVAL_DAYS
    );
  }

  // Calculate next review date
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + newInterval);

  // Calculate score (0-100)
  const recentResults = newHistory.slice(-10);
  const recentCorrectRate =
    recentResults.filter((h) => h.correct).length / Math.max(recentResults.length, 1);
  const newScore = Math.round(recentCorrectRate * 100);

  // Determine mastery level
  const newLevel = determineMasteryLevel(
    newScore,
    newStreak,
    newInterval,
    totalResponses,
    newAvgTime
  );

  return {
    ...record,
    level: newLevel,
    score: newScore,
    correct_count: newCorrectCount,
    wrong_count: newWrongCount,
    streak: newStreak,
    avg_response_time_ms: Math.round(newAvgTime),
    last_studied: now,
    next_review: nextReview.toISOString(),
    srs_interval_days: newInterval,
    srs_ease_factor: newEaseFactor,
    history: newHistory,
  };
}

function calculateQuality(result: ReviewResult): number {
  if (!result.correct) return 1;
  // Fast correct = 5, slow correct = 3
  if (result.responseTimeMs < 5000) return 5;
  if (result.responseTimeMs < 15000) return 4;
  return 3;
}

function determineMasteryLevel(
  score: number,
  streak: number,
  interval: number,
  totalAttempts: number,
  avgTimeMs: number
): MasteryLevel {
  if (totalAttempts === 0) return 'unlearned';
  if (score < 30) return 'needs_review';
  if (score < 50 || totalAttempts < 3) return 'learning';
  if (interval >= 14 && score >= 90 && avgTimeMs < 10000) return 'pm_ready';
  if (interval >= 7 && score >= 80) return 'practical';
  if (score >= 70 && streak >= 3) return 'retained';
  if (score >= 50) return 'learning';
  return 'needs_review';
}

/**
 * Check if an item is due for review
 */
export function isDueForReview(record: MasteryRecord): boolean {
  if (!record.next_review) return true;
  return new Date(record.next_review) <= new Date();
}

/**
 * Calculate priority score for review scheduling
 * Higher = more urgent to review
 */
export function calculateReviewPriority(record: MasteryRecord): number {
  if (record.level === 'unlearned') return 100;

  let priority = 0;

  // Overdue items get higher priority
  if (record.next_review) {
    const now = new Date();
    const reviewDate = new Date(record.next_review);
    const overdueDays =
      (now.getTime() - reviewDate.getTime()) / (1000 * 60 * 60 * 24);
    if (overdueDays > 0) priority += Math.min(overdueDays * 10, 50);
  }

  // Low score = higher priority
  priority += (100 - record.score) * 0.3;

  // Low streak = higher priority
  if (record.streak === 0) priority += 20;

  // Needs review level = highest priority
  if (record.level === 'needs_review') priority += 30;

  return priority;
}

/**
 * Get mastery level display info
 */
export function getMasteryLevelInfo(level: MasteryLevel): {
  label: string;
  color: string;
  bgColor: string;
} {
  switch (level) {
    case 'unlearned':
      return { label: '未学習', color: 'text-slate-400', bgColor: 'bg-slate-700' };
    case 'learning':
      return { label: '学習中', color: 'text-blue-400', bgColor: 'bg-blue-900/50' };
    case 'needs_review':
      return { label: '要復習', color: 'text-amber-400', bgColor: 'bg-amber-900/50' };
    case 'retained':
      return { label: '定着', color: 'text-green-400', bgColor: 'bg-green-900/50' };
    case 'practical':
      return { label: '実戦理解', color: 'text-cyan-400', bgColor: 'bg-cyan-900/50' };
    case 'pm_ready':
      return { label: '午後対応可', color: 'text-purple-400', bgColor: 'bg-purple-900/50' };
  }
}
