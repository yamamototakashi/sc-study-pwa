import { useMemo } from 'react';
import { Header } from '../components/layout';
import { Card, ProgressBar, Badge, MasteryBadge, DomainIcon } from '../components/common';
import { useUserStore } from '../stores/userStore';
import { useDataStore } from '../stores/dataStore';
import { getXPProgress } from '../engine';
import { DOMAINS, RANKS, MasteryLevel } from '../types';

export function ProgressPage() {
  const progress = useUserStore((s) => s.progress);
  const { questions, scenarioCases, termCards } = useDataStore();
  const xpProgress = getXPProgress(progress.xp);

  // Overall mastery distribution
  const masteryDistribution = useMemo(() => {
    const dist: Record<MasteryLevel, number> = {
      unlearned: 0,
      learning: 0,
      needs_review: 0,
      retained: 0,
      practical: 0,
      pm_ready: 0,
    };

    const allIds = [...questions.map((q) => q.id), ...scenarioCases.map((s) => s.id)];
    for (const id of allIds) {
      const record = progress.mastery_records[id];
      const level = record ? record.level : 'unlearned';
      dist[level]++;
    }
    return dist;
  }, [progress.mastery_records, questions, scenarioCases]);

  const totalItems = questions.length + scenarioCases.length;
  const learnedItems = totalItems - masteryDistribution.unlearned;

  // Domain-wise stats
  const domainStats = useMemo(() => {
    return DOMAINS.filter((d) => d.id !== 'pm_comprehensive').map((domain) => {
      const domainQuestions = questions.filter((q) => q.domain === domain.id);
      const domainScenarios = scenarioCases.filter((s) => s.domain === domain.id);
      const total = domainQuestions.length + domainScenarios.length;

      let correctTotal = 0;
      let attemptTotal = 0;

      [...domainQuestions.map((q) => q.id), ...domainScenarios.map((s) => s.id)].forEach(
        (id) => {
          const record = progress.mastery_records[id];
          if (record) {
            correctTotal += record.correct_count;
            attemptTotal += record.correct_count + record.wrong_count;
          }
        }
      );

      return {
        ...domain,
        total,
        accuracy: attemptTotal > 0 ? Math.round((correctTotal / attemptTotal) * 100) : 0,
        attempted: attemptTotal,
      };
    });
  }, [questions, scenarioCases, progress.mastery_records]);

  // Recent activity (last 7 days)
  const recentDays = useMemo(() => {
    const days: { date: string; count: number; xp: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const record = progress.daily_history.find((r) => r.date === dateStr);
      days.push({
        date: dateStr,
        count: record?.questions_answered || 0,
        xp: record?.xp_earned || 0,
      });
    }
    return days;
  }, [progress.daily_history]);

  const maxDayCount = Math.max(...recentDays.map((d) => d.count), 1);

  return (
    <div className="flex-1 flex flex-col">
      <Header title="学習進捗" />
      <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
        {/* Rank card */}
        <Card className="mb-4 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div>
              <Badge text={`Lv.${progress.rank.level}`} variant="info" size="md" />
              <span className="text-base font-bold text-cyber-50 ml-2">{progress.rank.title}</span>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-xp-gold">{progress.xp} XP</p>
            </div>
          </div>
          <ProgressBar
            value={xpProgress.current}
            max={xpProgress.target}
            color="purple"
            showLabel
          />
        </Card>

        {/* Stats overview */}
        <Card className="mb-4 animate-fade-in">
          <h3 className="text-sm font-bold text-cyber-100 mb-3">総合統計</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold text-accent-primary">{learnedItems}</p>
              <p className="text-xs text-cyber-400">学習済み / {totalItems}</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent-success">
                {Math.round((learnedItems / Math.max(totalItems, 1)) * 100)}%
              </p>
              <p className="text-xs text-cyber-400">カバー率</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-cyber-50">{progress.streak.current}</p>
              <p className="text-xs text-cyber-400">連続学習日数</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent-secondary">{progress.coins}</p>
              <p className="text-xs text-cyber-400">コイン</p>
            </div>
          </div>
        </Card>

        {/* Weekly activity */}
        <Card className="mb-4 animate-fade-in">
          <h3 className="text-sm font-bold text-cyber-100 mb-3">直近7日間</h3>
          <div className="flex items-end justify-between gap-1 h-20">
            {recentDays.map((day) => {
              const height = (day.count / maxDayCount) * 100;
              const dayLabel = new Date(day.date).toLocaleDateString('ja-JP', { weekday: 'short' });
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[9px] text-cyber-400">{day.count}</span>
                  <div className="w-full relative" style={{ height: '60px' }}>
                    <div
                      className={`absolute bottom-0 w-full rounded-t transition-all ${
                        day.count > 0 ? 'bg-accent-primary' : 'bg-cyber-600/30'
                      }`}
                      style={{ height: `${Math.max(height, 4)}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-cyber-500">{dayLabel}</span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Mastery distribution */}
        <Card className="mb-4 animate-fade-in">
          <h3 className="text-sm font-bold text-cyber-100 mb-3">習熟度分布</h3>
          <div className="space-y-2">
            {(
              [
                ['pm_ready', '午後対応可'],
                ['practical', '実戦理解'],
                ['retained', '定着'],
                ['learning', '学習中'],
                ['needs_review', '要復習'],
                ['unlearned', '未学習'],
              ] as [MasteryLevel, string][]
            ).map(([level, label]) => (
              <div key={level} className="flex items-center gap-2">
                <MasteryBadge level={level} />
                <ProgressBar
                  value={masteryDistribution[level]}
                  max={Math.max(totalItems, 1)}
                  color={
                    level === 'pm_ready'
                      ? 'purple'
                      : level === 'practical' || level === 'retained'
                        ? 'green'
                        : level === 'needs_review'
                          ? 'amber'
                          : level === 'unlearned'
                            ? 'red'
                            : 'cyan'
                  }
                  size="sm"
                />
                <span className="text-xs text-cyber-400 w-8 text-right">
                  {masteryDistribution[level]}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Domain breakdown */}
        <Card className="mb-4 animate-fade-in">
          <h3 className="text-sm font-bold text-cyber-100 mb-3">分野別正答率</h3>
          <div className="space-y-3">
            {domainStats
              .filter((d) => d.attempted > 0)
              .sort((a, b) => a.accuracy - b.accuracy)
              .map((domain) => (
                <div key={domain.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-cyber-200 truncate">
                      {domain.icon} {domain.name}
                    </span>
                    <span className="text-xs font-mono text-cyber-400">{domain.accuracy}%</span>
                  </div>
                  <ProgressBar
                    value={domain.accuracy}
                    max={100}
                    color={domain.accuracy < 50 ? 'red' : domain.accuracy < 70 ? 'amber' : 'green'}
                    size="sm"
                  />
                </div>
              ))}
          </div>
        </Card>

        {/* Badges */}
        {progress.badges.length > 0 && (
          <Card className="animate-fade-in">
            <h3 className="text-sm font-bold text-cyber-100 mb-3">獲得バッジ</h3>
            <div className="grid grid-cols-3 gap-3">
              {progress.badges.map((badge) => (
                <div key={badge.id} className="text-center">
                  <div className="text-2xl mb-1">{badge.icon}</div>
                  <p className="text-[10px] text-cyber-200 font-medium">{badge.name}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
