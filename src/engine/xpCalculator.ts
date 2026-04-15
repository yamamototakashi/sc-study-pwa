/**
 * XP and Reward Calculation Engine
 */
import { RANKS, RankInfo, Badge, SessionAnswer } from '../types';

const BASE_XP_CORRECT = 10;
const BASE_XP_WRONG = 2; // Still get some XP for attempting
const STREAK_BONUS_MULTIPLIER = 0.5;
const SPEED_BONUS_THRESHOLD_MS = 10000;
const SPEED_BONUS_XP = 3;
const DAILY_COMPLETION_BONUS = 50;
const COINS_PER_CORRECT = 5;

export interface SessionReward {
  xpEarned: number;
  coinsEarned: number;
  newBadges: Badge[];
  streakBonus: number;
  speedBonus: number;
  accuracyBonus: number;
}

export function calculateSessionReward(
  answers: SessionAnswer[],
  currentStreak: number,
  existingBadges: Badge[]
): SessionReward {
  let xp = 0;
  let coins = 0;
  let speedBonus = 0;
  let streakBonus = 0;

  const correctCount = answers.filter((a) => a.correct).length;
  const accuracy = answers.length > 0 ? correctCount / answers.length : 0;

  for (const answer of answers) {
    if (answer.correct) {
      xp += BASE_XP_CORRECT;
      coins += COINS_PER_CORRECT;

      // Speed bonus
      if (answer.time_ms < SPEED_BONUS_THRESHOLD_MS) {
        xp += SPEED_BONUS_XP;
        speedBonus += SPEED_BONUS_XP;
      }
    } else {
      xp += BASE_XP_WRONG;
    }
  }

  // Streak bonus
  if (currentStreak > 0) {
    const bonus = Math.floor(xp * STREAK_BONUS_MULTIPLIER * Math.min(currentStreak / 7, 1));
    xp += bonus;
    streakBonus = bonus;
  }

  // Accuracy bonus
  let accuracyBonus = 0;
  if (accuracy >= 0.9 && answers.length >= 5) {
    accuracyBonus = 30;
    xp += accuracyBonus;
  } else if (accuracy >= 0.8 && answers.length >= 5) {
    accuracyBonus = 15;
    xp += accuracyBonus;
  }

  // Daily completion bonus
  if (answers.length >= 5) {
    xp += DAILY_COMPLETION_BONUS;
  }

  // Check for new badges
  const newBadges = checkBadges(answers, correctCount, currentStreak, existingBadges);

  return {
    xpEarned: xp,
    coinsEarned: coins,
    newBadges,
    streakBonus,
    speedBonus,
    accuracyBonus,
  };
}

export function getRankForXP(xp: number): RankInfo {
  let currentRank = RANKS[0];
  for (const rank of RANKS) {
    if (xp >= rank.xp_required) {
      currentRank = rank;
    } else {
      break;
    }
  }

  const nextRank = RANKS.find((r) => r.xp_required > xp);
  return {
    level: currentRank.level,
    title: currentRank.title,
    xp_for_next: nextRank ? nextRank.xp_required : currentRank.xp_required,
  };
}

export function getXPProgress(xp: number): { current: number; target: number; percentage: number } {
  const rank = getRankForXP(xp);
  const currentRankData = RANKS.find((r) => r.level === rank.level)!;
  const nextRankData = RANKS.find((r) => r.level === rank.level + 1);

  if (!nextRankData) {
    return { current: xp, target: xp, percentage: 100 };
  }

  const current = xp - currentRankData.xp_required;
  const target = nextRankData.xp_required - currentRankData.xp_required;
  return {
    current,
    target,
    percentage: Math.round((current / target) * 100),
  };
}

function checkBadges(
  answers: SessionAnswer[],
  correctCount: number,
  streak: number,
  existing: Badge[]
): Badge[] {
  const now = new Date().toISOString();
  const existingIds = new Set(existing.map((b) => b.id));
  const newBadges: Badge[] = [];

  const badgeDefs: { id: string; name: string; description: string; icon: string; condition: () => boolean }[] = [
    {
      id: 'first_study',
      name: '学習開始',
      description: '初めての学習を完了した',
      icon: '🎓',
      condition: () => answers.length > 0,
    },
    {
      id: 'perfect_10',
      name: '完璧な10問',
      description: '10問連続正解を達成した',
      icon: '🏆',
      condition: () => correctCount >= 10 && correctCount === answers.length,
    },
    {
      id: 'streak_3',
      name: '3日連続',
      description: '3日連続で学習を続けた',
      icon: '🔥',
      condition: () => streak >= 3,
    },
    {
      id: 'streak_7',
      name: '1週間継続',
      description: '7日連続で学習を続けた',
      icon: '⭐',
      condition: () => streak >= 7,
    },
    {
      id: 'streak_30',
      name: '1ヶ月継続',
      description: '30日連続で学習を続けた',
      icon: '👑',
      condition: () => streak >= 30,
    },
    {
      id: 'speed_demon',
      name: 'スピードマスター',
      description: '全問5秒以内に正解した',
      icon: '⚡',
      condition: () =>
        answers.length >= 5 &&
        answers.every((a) => a.correct && a.time_ms < 5000),
    },
  ];

  for (const def of badgeDefs) {
    if (!existingIds.has(def.id) && def.condition()) {
      newBadges.push({
        id: def.id,
        name: def.name,
        description: def.description,
        icon: def.icon,
        earned_at: now,
      });
    }
  }

  return newBadges;
}
