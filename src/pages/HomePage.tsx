import { useNavigate } from 'react-router-dom';
import { Card, ProgressBar, Badge } from '../components/common';
import { useUserStore } from '../stores/userStore';
import { useDataStore } from '../stores/dataStore';
import { getXPProgress } from '../engine';
import { RANKS } from '../types';

export function HomePage() {
  const navigate = useNavigate();
  const progress = useUserStore((s) => s.progress);
  const todayRecord = useUserStore((s) => s.getTodayRecord());
  const { questions, scenarioCases } = useDataStore();
  const xpProgress = getXPProgress(progress.xp);

  const masteryEntries = Object.values(progress.mastery_records);
  const learnedCount = masteryEntries.filter((m) => m.level !== 'unlearned').length;
  const retainedCount = masteryEntries.filter(
    (m) => m.level === 'retained' || m.level === 'practical' || m.level === 'pm_ready'
  ).length;

  return (
    <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
      {/* Rank & XP Header */}
      <div className="mb-6 animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs text-cyber-400">現在のランク</p>
            <h2 className="text-lg font-bold text-cyber-50 flex items-center gap-2">
              <span className="text-accent-secondary">Lv.{progress.rank.level}</span>
              {progress.rank.title}
            </h2>
          </div>
          <div className="text-right">
            <p className="text-xs text-cyber-400">ストリーク</p>
            <p className="text-lg font-bold text-xp-gold">🔥 {progress.streak.current}日</p>
          </div>
        </div>
        <ProgressBar
          value={xpProgress.current}
          max={xpProgress.target}
          color="purple"
          size="sm"
          showLabel
          label={`XP: ${progress.xp}`}
        />
      </div>

      {/* Daily Challenge Card */}
      <Card
        className="mb-4 animate-fade-in"
        onClick={() => navigate('/daily')}
        glow={!todayRecord}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-cyber-50 mb-1">デイリーチャレンジ</h3>
            <p className="text-xs text-cyber-300">
              {todayRecord
                ? `今日: ${todayRecord.questions_answered}問回答済み`
                : '今日の学習を始めよう!'}
            </p>
          </div>
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-accent-primary/20 flex items-center justify-center">
            <svg className="w-6 h-6 text-accent-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Card onClick={() => navigate('/am-study')} className="animate-fade-in">
          <div className="text-center">
            <div className="w-10 h-10 rounded-xl bg-blue-900/40 flex items-center justify-center mx-auto mb-2">
              <span className="text-lg">📝</span>
            </div>
            <h3 className="text-sm font-bold text-cyber-100">午前対策</h3>
            <p className="text-[10px] text-cyber-400 mt-0.5">知識定着</p>
          </div>
        </Card>

        <Card onClick={() => navigate('/pm-study')} className="animate-fade-in">
          <div className="text-center">
            <div className="w-10 h-10 rounded-xl bg-purple-900/40 flex items-center justify-center mx-auto mb-2">
              <span className="text-lg">🔬</span>
            </div>
            <h3 className="text-sm font-bold text-cyber-100">午後対策</h3>
            <p className="text-[10px] text-cyber-400 mt-0.5">ケース判断</p>
          </div>
        </Card>

        <Card onClick={() => navigate('/weakpoints')} className="animate-fade-in">
          <div className="text-center">
            <div className="w-10 h-10 rounded-xl bg-amber-900/40 flex items-center justify-center mx-auto mb-2">
              <span className="text-lg">🎯</span>
            </div>
            <h3 className="text-sm font-bold text-cyber-100">苦手克服</h3>
            <p className="text-[10px] text-cyber-400 mt-0.5">弱点補強</p>
          </div>
        </Card>

        <Card onClick={() => navigate('/encyclopedia')} className="animate-fade-in">
          <div className="text-center">
            <div className="w-10 h-10 rounded-xl bg-cyan-900/40 flex items-center justify-center mx-auto mb-2">
              <span className="text-lg">📖</span>
            </div>
            <h3 className="text-sm font-bold text-cyber-100">知識図鑑</h3>
            <p className="text-[10px] text-cyber-400 mt-0.5">用語学習</p>
          </div>
        </Card>
      </div>

      {/* Stats overview */}
      <Card className="mb-4 animate-fade-in">
        <h3 className="text-sm font-bold text-cyber-100 mb-3">学習状況</h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-xl font-bold text-accent-primary">{questions.length}</p>
            <p className="text-[10px] text-cyber-400">午前問題数</p>
          </div>
          <div>
            <p className="text-xl font-bold text-accent-secondary">{scenarioCases.length}</p>
            <p className="text-[10px] text-cyber-400">午後ケース数</p>
          </div>
          <div>
            <p className="text-xl font-bold text-accent-success">{retainedCount}</p>
            <p className="text-[10px] text-cyber-400">定着済み</p>
          </div>
        </div>
      </Card>

      {/* Today's progress */}
      {todayRecord && (
        <Card className="animate-fade-in">
          <h3 className="text-sm font-bold text-cyber-100 mb-2">今日の実績</h3>
          <div className="flex justify-between text-center">
            <div>
              <p className="text-lg font-bold text-cyber-50">{todayRecord.questions_answered}</p>
              <p className="text-[10px] text-cyber-400">回答数</p>
            </div>
            <div>
              <p className="text-lg font-bold text-accent-success">
                {todayRecord.questions_answered > 0
                  ? Math.round((todayRecord.correct_count / todayRecord.questions_answered) * 100)
                  : 0}%
              </p>
              <p className="text-[10px] text-cyber-400">正答率</p>
            </div>
            <div>
              <p className="text-lg font-bold text-xp-gold">+{todayRecord.xp_earned}</p>
              <p className="text-[10px] text-cyber-400">XP</p>
            </div>
            <div>
              <p className="text-lg font-bold text-cyber-50">
                {Math.round(todayRecord.time_spent_seconds / 60)}分
              </p>
              <p className="text-[10px] text-cyber-400">学習時間</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
