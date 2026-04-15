import { Header } from '../components/layout';
import { Card, Badge, ProgressBar } from '../components/common';
import { useDataStore } from '../stores/dataStore';
import { DOMAINS } from '../types';

export function StudyPlanPage() {
  const { studyPlan } = useDataStore();

  if (!studyPlan) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-cyber-400">学習計画を読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Header title="学習計画" showBack />
      <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
        <p className="text-sm text-cyber-300 mb-4">
          8週間の学習計画です。分野を段階的にカバーしながら、午前知識と午後判断力をバランスよく強化します。
        </p>

        <div className="space-y-3">
          {studyPlan.weekly_targets.map((week) => (
            <Card key={week.week} className="animate-fade-in">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-cyber-50">第{week.week}週</h3>
                <Badge text={`Week ${week.week}`} variant="info" />
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-cyber-400 mb-1">重点分野</p>
                  <div className="flex flex-wrap gap-1">
                    {week.focus_domains.map((domainId) => {
                      const domain = DOMAINS.find((d) => d.id === domainId);
                      return domain ? (
                        <Badge key={domainId} text={`${domain.icon} ${domain.name}`} variant="default" />
                      ) : null;
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center mt-2">
                  <div className="bg-cyber-600/30 rounded-lg py-1.5">
                    <p className="text-sm font-bold text-accent-primary">{week.am_questions_target}</p>
                    <p className="text-[10px] text-cyber-400">午前問題</p>
                  </div>
                  <div className="bg-cyber-600/30 rounded-lg py-1.5">
                    <p className="text-sm font-bold text-accent-secondary">{week.pm_cases_target}</p>
                    <p className="text-[10px] text-cyber-400">午後ケース</p>
                  </div>
                  <div className="bg-cyber-600/30 rounded-lg py-1.5">
                    <p className="text-sm font-bold text-accent-success">{week.review_target}</p>
                    <p className="text-[10px] text-cyber-400">復習</p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <h3 className="text-sm font-bold text-cyber-100 mt-6 mb-3">マイルストーン</h3>
        <div className="space-y-2">
          {studyPlan.milestones.map((milestone) => (
            <Card key={milestone.id} className="animate-fade-in">
              <div className="flex items-start gap-3">
                <span className="text-lg">🏁</span>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-cyber-50">{milestone.name}</h4>
                  <p className="text-xs text-cyber-400 mt-0.5">{milestone.criteria}</p>
                  <p className="text-xs text-accent-success mt-1">{milestone.reward}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
