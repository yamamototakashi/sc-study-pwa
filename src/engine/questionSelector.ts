/**
 * Question Selection Engine
 * Selects questions based on SRS state, weakpoints, and study mode
 */
import { Question, ScenarioCase, MasteryRecord, StudyMode, DomainId } from '../types';
import { isDueForReview, calculateReviewPriority, createInitialMasteryRecord } from './srs';

interface SelectionOptions {
  mode: StudyMode;
  count: number;
  domain?: DomainId;
  difficulty?: number;
  excludeIds?: string[];
}

interface QuestionPool {
  questions: Question[];
  scenarios: ScenarioCase[];
  masteryRecords: Record<string, MasteryRecord>;
  weakpoints: string[];
}

/**
 * Select questions for a study session
 */
export function selectQuestions(
  pool: QuestionPool,
  options: SelectionOptions
): string[] {
  const { mode, count, domain, difficulty, excludeIds = [] } = options;
  const excluded = new Set(excludeIds);

  switch (mode) {
    case 'daily':
      return selectDailyQuestions(pool, count, excluded);
    case 'am_study':
      return selectAmQuestions(pool, count, domain, difficulty, excluded);
    case 'pm_study':
      return selectPmQuestions(pool, count, domain, difficulty, excluded);
    case 'weakpoint':
      return selectWeakpointQuestions(pool, count, excluded);
    default:
      return selectAmQuestions(pool, count, domain, difficulty, excluded);
  }
}

/**
 * Daily challenge: mix of new, review, and weakpoint questions
 */
function selectDailyQuestions(
  pool: QuestionPool,
  count: number,
  excluded: Set<string>
): string[] {
  const newCount = Math.ceil(count * 0.3);
  const reviewCount = Math.ceil(count * 0.4);
  const weakCount = count - newCount - reviewCount;

  const result: string[] = [];

  // 1. Review items (due for review)
  const reviewItems = getReviewDueQuestions(pool, excluded);
  result.push(...reviewItems.slice(0, reviewCount));
  reviewItems.forEach((id) => excluded.add(id));

  // 2. Weakpoint items
  const weakItems = getWeakpointQuestions(pool, excluded);
  result.push(...weakItems.slice(0, weakCount));
  weakItems.forEach((id) => excluded.add(id));

  // 3. New items (unlearned)
  const newItems = getNewQuestions(pool, excluded);
  result.push(...newItems.slice(0, newCount));

  // 4. Fill remaining with any available
  if (result.length < count) {
    const remaining = pool.questions
      .filter((q) => !excluded.has(q.id) && !result.includes(q.id))
      .map((q) => q.id);
    result.push(...remaining.slice(0, count - result.length));
  }

  return shuffleArray(result).slice(0, count);
}

/**
 * AM study: knowledge-focused questions
 */
function selectAmQuestions(
  pool: QuestionPool,
  count: number,
  domain?: DomainId,
  difficulty?: number,
  excluded: Set<string> = new Set()
): string[] {
  let candidates = pool.questions.filter((q) => !excluded.has(q.id));

  if (domain) {
    candidates = candidates.filter((q) => q.domain === domain);
  }
  if (difficulty) {
    candidates = candidates.filter(
      (q) => Math.abs(q.difficulty - difficulty) <= 1
    );
  }

  // Sort by review priority
  const scored = candidates.map((q) => {
    const mastery = pool.masteryRecords[q.id] || createInitialMasteryRecord(q.id);
    return { id: q.id, priority: calculateReviewPriority(mastery) };
  });

  scored.sort((a, b) => b.priority - a.priority);

  // Mix high priority (70%) with random (30%) for variety
  const highPriority = scored.slice(0, Math.ceil(count * 0.7)).map((s) => s.id);
  const rest = scored.slice(Math.ceil(count * 0.7));
  const random = shuffleArray(rest.map((s) => s.id)).slice(
    0,
    count - highPriority.length
  );

  return shuffleArray([...highPriority, ...random]).slice(0, count);
}

/**
 * PM study: scenario-based questions
 */
function selectPmQuestions(
  pool: QuestionPool,
  count: number,
  domain?: DomainId,
  difficulty?: number,
  excluded: Set<string> = new Set()
): string[] {
  let candidates = pool.scenarios.filter((s) => !excluded.has(s.id));

  if (domain) {
    candidates = candidates.filter((s) => s.domain === domain);
  }
  if (difficulty) {
    candidates = candidates.filter(
      (s) => Math.abs(s.difficulty - difficulty) <= 1
    );
  }

  const scored = candidates.map((s) => {
    const mastery = pool.masteryRecords[s.id] || createInitialMasteryRecord(s.id);
    return { id: s.id, priority: calculateReviewPriority(mastery) };
  });

  scored.sort((a, b) => b.priority - a.priority);
  return scored.slice(0, count).map((s) => s.id);
}

/**
 * Weakpoint mode: focus on items with low mastery
 */
function selectWeakpointQuestions(
  pool: QuestionPool,
  count: number,
  excluded: Set<string>
): string[] {
  const weakQuestions = pool.questions
    .filter((q) => {
      if (excluded.has(q.id)) return false;
      const mastery = pool.masteryRecords[q.id];
      if (!mastery) return false;
      return mastery.level === 'needs_review' || mastery.score < 50;
    })
    .map((q) => {
      const mastery = pool.masteryRecords[q.id]!;
      return { id: q.id, score: mastery.score };
    });

  // Also include questions matching weakpoint tags
  const taggedQuestions = pool.questions
    .filter((q) => {
      if (excluded.has(q.id)) return false;
      return q.tags.some((tag) => pool.weakpoints.includes(tag));
    })
    .map((q) => {
      const mastery = pool.masteryRecords[q.id] || createInitialMasteryRecord(q.id);
      return { id: q.id, score: mastery.score };
    });

  const all = [...weakQuestions, ...taggedQuestions];
  const unique = Array.from(new Map(all.map((q) => [q.id, q])).values());
  unique.sort((a, b) => a.score - b.score);

  return unique.slice(0, count).map((q) => q.id);
}

function getReviewDueQuestions(pool: QuestionPool, excluded: Set<string>): string[] {
  return pool.questions
    .filter((q) => {
      if (excluded.has(q.id)) return false;
      const mastery = pool.masteryRecords[q.id];
      return mastery && isDueForReview(mastery);
    })
    .sort((a, b) => {
      const ma = pool.masteryRecords[a.id]!;
      const mb = pool.masteryRecords[b.id]!;
      return calculateReviewPriority(mb) - calculateReviewPriority(ma);
    })
    .map((q) => q.id);
}

function getWeakpointQuestions(pool: QuestionPool, excluded: Set<string>): string[] {
  return pool.questions
    .filter((q) => {
      if (excluded.has(q.id)) return false;
      const mastery = pool.masteryRecords[q.id];
      return mastery && (mastery.level === 'needs_review' || mastery.score < 40);
    })
    .map((q) => q.id);
}

function getNewQuestions(pool: QuestionPool, excluded: Set<string>): string[] {
  return shuffleArray(
    pool.questions
      .filter((q) => {
        if (excluded.has(q.id)) return false;
        return !pool.masteryRecords[q.id] || pool.masteryRecords[q.id].level === 'unlearned';
      })
      .map((q) => q.id)
  );
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
