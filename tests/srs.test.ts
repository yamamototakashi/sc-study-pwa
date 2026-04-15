import { describe, it, expect } from 'vitest';
import {
  createInitialMasteryRecord,
  updateMasteryAfterReview,
  isDueForReview,
  calculateReviewPriority,
  getMasteryLevelInfo,
} from '../src/engine/srs';

describe('SRS Engine', () => {
  describe('createInitialMasteryRecord', () => {
    it('should create a record with default values', () => {
      const record = createInitialMasteryRecord('q_001');
      expect(record.item_id).toBe('q_001');
      expect(record.level).toBe('unlearned');
      expect(record.score).toBe(0);
      expect(record.correct_count).toBe(0);
      expect(record.wrong_count).toBe(0);
      expect(record.streak).toBe(0);
      expect(record.srs_interval_days).toBe(0);
      expect(record.srs_ease_factor).toBe(2.5);
      expect(record.history).toHaveLength(0);
    });
  });

  describe('updateMasteryAfterReview', () => {
    it('should update correctly on correct answer', () => {
      const initial = createInitialMasteryRecord('q_001');
      const updated = updateMasteryAfterReview(initial, {
        correct: true,
        responseTimeMs: 3000,
        questionId: 'q_001',
      });

      expect(updated.correct_count).toBe(1);
      expect(updated.wrong_count).toBe(0);
      expect(updated.streak).toBe(1);
      expect(updated.srs_interval_days).toBe(1);
      expect(updated.last_studied).not.toBeNull();
      expect(updated.next_review).not.toBeNull();
      expect(updated.history).toHaveLength(1);
    });

    it('should reset streak on incorrect answer', () => {
      let record = createInitialMasteryRecord('q_001');
      // Two correct answers first
      record = updateMasteryAfterReview(record, {
        correct: true,
        responseTimeMs: 3000,
        questionId: 'q_001',
      });
      record = updateMasteryAfterReview(record, {
        correct: true,
        responseTimeMs: 3000,
        questionId: 'q_001',
      });
      expect(record.streak).toBe(2);

      // Then incorrect
      record = updateMasteryAfterReview(record, {
        correct: false,
        responseTimeMs: 5000,
        questionId: 'q_001',
      });
      expect(record.streak).toBe(0);
      expect(record.wrong_count).toBe(1);
      expect(record.srs_interval_days).toBe(0);
    });

    it('should progress through intervals on consecutive correct answers', () => {
      let record = createInitialMasteryRecord('q_001');

      // First correct: interval = 1
      record = updateMasteryAfterReview(record, {
        correct: true,
        responseTimeMs: 3000,
        questionId: 'q_001',
      });
      expect(record.srs_interval_days).toBe(1);

      // Second correct: interval = 3
      record = updateMasteryAfterReview(record, {
        correct: true,
        responseTimeMs: 3000,
        questionId: 'q_001',
      });
      expect(record.srs_interval_days).toBe(3);

      // Third correct: interval = 3 * ease_factor (approximately)
      record = updateMasteryAfterReview(record, {
        correct: true,
        responseTimeMs: 3000,
        questionId: 'q_001',
      });
      expect(record.srs_interval_days).toBeGreaterThan(3);
    });

    it('should calculate score based on recent history', () => {
      let record = createInitialMasteryRecord('q_001');

      // 10 correct answers
      for (let i = 0; i < 10; i++) {
        record = updateMasteryAfterReview(record, {
          correct: true,
          responseTimeMs: 3000,
          questionId: 'q_001',
        });
      }
      expect(record.score).toBe(100);

      // 5 wrong answers
      for (let i = 0; i < 5; i++) {
        record = updateMasteryAfterReview(record, {
          correct: false,
          responseTimeMs: 5000,
          questionId: 'q_001',
        });
      }
      expect(record.score).toBeLessThan(100);
    });
  });

  describe('isDueForReview', () => {
    it('should return true for records with no next_review', () => {
      const record = createInitialMasteryRecord('q_001');
      expect(isDueForReview(record)).toBe(true);
    });

    it('should return true for past due records', () => {
      const record = createInitialMasteryRecord('q_001');
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      record.next_review = pastDate.toISOString();
      expect(isDueForReview(record)).toBe(true);
    });

    it('should return false for future records', () => {
      const record = createInitialMasteryRecord('q_001');
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      record.next_review = futureDate.toISOString();
      expect(isDueForReview(record)).toBe(false);
    });
  });

  describe('calculateReviewPriority', () => {
    it('should give highest priority to unlearned items', () => {
      const unlearned = createInitialMasteryRecord('q_001');
      expect(calculateReviewPriority(unlearned)).toBe(100);
    });

    it('should give higher priority to overdue items', () => {
      const overdue = createInitialMasteryRecord('q_001');
      overdue.level = 'learning';
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 5);
      overdue.next_review = pastDate.toISOString();
      overdue.score = 50;

      const notOverdue = createInitialMasteryRecord('q_002');
      notOverdue.level = 'learning';
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5);
      notOverdue.next_review = futureDate.toISOString();
      notOverdue.score = 50;

      expect(calculateReviewPriority(overdue)).toBeGreaterThan(
        calculateReviewPriority(notOverdue)
      );
    });
  });

  describe('getMasteryLevelInfo', () => {
    it('should return correct labels for all levels', () => {
      expect(getMasteryLevelInfo('unlearned').label).toBe('未学習');
      expect(getMasteryLevelInfo('learning').label).toBe('学習中');
      expect(getMasteryLevelInfo('needs_review').label).toBe('要復習');
      expect(getMasteryLevelInfo('retained').label).toBe('定着');
      expect(getMasteryLevelInfo('practical').label).toBe('実戦理解');
      expect(getMasteryLevelInfo('pm_ready').label).toBe('午後対応可');
    });
  });
});
