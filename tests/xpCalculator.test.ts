import { describe, it, expect } from 'vitest';
import {
  calculateSessionReward,
  getRankForXP,
  getXPProgress,
} from '../src/engine/xpCalculator';
import { SessionAnswer } from '../src/types';

function makeAnswer(correct: boolean, timeMs: number = 5000): SessionAnswer {
  return {
    question_id: `q_${Math.random()}`,
    selected_choice_id: 'a',
    correct,
    time_ms: timeMs,
    answered_at: new Date().toISOString(),
  };
}

describe('XP Calculator', () => {
  describe('calculateSessionReward', () => {
    it('should give XP for correct answers', () => {
      const answers = [makeAnswer(true), makeAnswer(true)];
      const reward = calculateSessionReward(answers, 0, []);
      expect(reward.xpEarned).toBeGreaterThan(0);
      expect(reward.coinsEarned).toBeGreaterThan(0);
    });

    it('should give less XP for wrong answers', () => {
      const correctAnswers = [makeAnswer(true), makeAnswer(true)];
      const wrongAnswers = [makeAnswer(false), makeAnswer(false)];

      const correctReward = calculateSessionReward(correctAnswers, 0, []);
      const wrongReward = calculateSessionReward(wrongAnswers, 0, []);

      expect(correctReward.xpEarned).toBeGreaterThan(wrongReward.xpEarned);
    });

    it('should apply speed bonus for fast answers', () => {
      const slowAnswers = [makeAnswer(true, 20000)];
      const fastAnswers = [makeAnswer(true, 3000)];

      const slowReward = calculateSessionReward(slowAnswers, 0, []);
      const fastReward = calculateSessionReward(fastAnswers, 0, []);

      expect(fastReward.speedBonus).toBeGreaterThan(slowReward.speedBonus);
    });

    it('should apply streak bonus', () => {
      const answers = [makeAnswer(true)];
      const noStreakReward = calculateSessionReward(answers, 0, []);
      const streakReward = calculateSessionReward(answers, 7, []);

      expect(streakReward.xpEarned).toBeGreaterThan(noStreakReward.xpEarned);
    });

    it('should detect first_study badge', () => {
      const answers = [makeAnswer(true)];
      const reward = calculateSessionReward(answers, 0, []);
      const hasBadge = reward.newBadges.some((b) => b.id === 'first_study');
      expect(hasBadge).toBe(true);
    });

    it('should not give duplicate badges', () => {
      const answers = [makeAnswer(true)];
      const existingBadges = [
        {
          id: 'first_study',
          name: '学習開始',
          description: '',
          icon: '🎓',
          earned_at: new Date().toISOString(),
        },
      ];
      const reward = calculateSessionReward(answers, 0, existingBadges);
      const hasBadge = reward.newBadges.some((b) => b.id === 'first_study');
      expect(hasBadge).toBe(false);
    });
  });

  describe('getRankForXP', () => {
    it('should return level 1 for 0 XP', () => {
      const rank = getRankForXP(0);
      expect(rank.level).toBe(1);
      expect(rank.title).toBe('見習いオペレーター');
    });

    it('should return level 2 for 500 XP', () => {
      const rank = getRankForXP(500);
      expect(rank.level).toBe(2);
      expect(rank.title).toBe('脆弱性ハンター');
    });

    it('should return highest rank for max XP', () => {
      const rank = getRankForXP(100000);
      expect(rank.level).toBe(8);
      expect(rank.title).toBe('支援士マスター');
    });
  });

  describe('getXPProgress', () => {
    it('should show progress within current rank', () => {
      const progress = getXPProgress(250);
      expect(progress.current).toBe(250);
      expect(progress.target).toBe(500);
      expect(progress.percentage).toBe(50);
    });

    it('should show 100% for max rank', () => {
      const progress = getXPProgress(100000);
      expect(progress.percentage).toBe(100);
    });
  });
});
