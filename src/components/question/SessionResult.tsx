import { SessionAnswer, RANKS } from '../../types';
import { Card, ProgressBar, Badge } from '../common';
import { useUserStore } from '../../stores/userStore';
import { getXPProgress } from '../../engine';

interface SessionResultProps {
  answers: SessionAnswer[];
  xpEarned: number;
  coinsEarned: number;
  onFinish: () => void;
}

export function SessionResult({ answers, xpEarned, coinsEarned, onFinish }: SessionResultProps) {
  const progress = useUserStore((s) => s.progress);
  const correctCount = answers.filter((a) => a.correct).length;
  const accuracy = answers.length > 0 ? Math.round((correctCount / answers.length) * 100) : 0;
  const totalTime = answers.reduce((sum, a) => sum + a.time_ms, 0);
  const avgTime = answers.length > 0 ? Math.round(totalTime / answers.length / 1000) : 0;
  const xpProgress = getXPProgress(progress.xp);
  const currentRankData = RANKS.find((r) => r.level === progress.rank.level);
  const nextRankData = RANKS.find((r) => r.level === progress.rank.level + 1);

  return (
    <div className="animate-slide-up px-4 pb-20">
      {/* Header */}
      <div className="text-center py-6">
        <h2 className="text-xl font-bold text-cyber-50 mb-1">セッション完了</h2>
        <p className="text-sm text-cyber-400">お疲れさまでした!</p>
      </div>

      {/* Score card */}
      <Card className="mb-4 text-center">
        <div className="text-5xl font-bold text-accent-primary mb-1">{accuracy}%</div>
        <p className="text-sm text-cyber-300">
          {correctCount} / {answers.length} 問正解
        </p>
        <div className="flex justify-center gap-6 mt-4">
          <div>
            <p className="text-xs text-cyber-400">平均回答時間</p>
            <p className="text-lg font-bold text-cyber-100">{avgTime}秒</p>
          </div>
          <div>
            <p className="text-xs text-cyber-400">合計時間</p>
            <p className="text-lg font-bold text-cyber-100">{Math.round(totalTime / 1000)}秒</p>
          </div>
        </div>
      </Card>

      {/* Rewards */}
      <Card className="mb-4">
        <h3 className="text-sm font-bold text-cyber-100 mb-3">獲得報酬</h3>
        <div className="flex justify-around">
          <div className="text-center">
            <span className="text-2xl font-bold text-xp-gold">+{xpEarned}</span>
            <p className="text-xs text-cyber-400 mt-1">XP</p>
          </div>
          <div className="text-center">
            <span className="text-2xl font-bold text-accent-primary">+{coinsEarned}</span>
            <p className="text-xs text-cyber-400 mt-1">コイン</p>
          </div>
        </div>
      </Card>

      {/* Rank progress */}
      <Card className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <Badge text={`Lv.${progress.rank.level}`} variant="info" />
            <span className="text-sm text-cyber-100 ml-2">{progress.rank.title}</span>
          </div>
          {nextRankData && (
            <span className="text-xs text-cyber-400">次: {nextRankData.title}</span>
          )}
        </div>
        <ProgressBar
          value={xpProgress.current}
          max={xpProgress.target}
          color="purple"
          size="md"
          showLabel
        />
      </Card>

      {/* Streak */}
      <Card className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔥</span>
            <div>
              <p className="text-sm font-bold text-cyber-100">{progress.streak.current}日連続</p>
              <p className="text-xs text-cyber-400">最長: {progress.streak.longest}日</p>
            </div>
          </div>
          <Badge
            text={progress.streak.current >= 7 ? '継続中!' : 'がんばろう!'}
            variant={progress.streak.current >= 7 ? 'success' : 'info'}
          />
        </div>
      </Card>

      {/* Finish button */}
      <button
        onClick={onFinish}
        className="w-full py-3.5 rounded-xl font-bold text-base bg-accent-primary text-cyber-900 card-press"
      >
        ホームに戻る
      </button>
    </div>
  );
}
