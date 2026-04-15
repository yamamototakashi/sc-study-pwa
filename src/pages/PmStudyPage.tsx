import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout';
import { Card, Badge, DomainIcon, ProgressBar } from '../components/common';
import { QuestionCard, ResultPanel, SessionResult } from '../components/question';
import { useDataStore } from '../stores/dataStore';
import { useUserStore } from '../stores/userStore';
import { selectQuestions } from '../engine';
import { DOMAINS, DomainId, ScenarioCase } from '../types';

type ViewState = 'case_select' | 'studying' | 'result' | 'session_complete';

export function PmStudyPage() {
  const navigate = useNavigate();
  const { scenarioCases } = useDataStore();
  const {
    progress,
    currentSession,
    startSession,
    answerQuestion,
    completeSession,
    getCurrentQuestion,
    nextQuestion,
    updateStreak,
  } = useUserStore();

  const [viewState, setViewState] = useState<ViewState>(
    currentSession?.mode === 'pm_study' ? 'studying' : 'case_select'
  );
  const [lastAnswer, setLastAnswer] = useState<{ choiceId: string; correct: boolean } | null>(null);
  const [sessionReward, setSessionReward] = useState({ xpEarned: 0, coinsEarned: 0 });

  const startScenarioStudy = (domainId?: DomainId) => {
    const selectedIds = selectQuestions(
      {
        questions: [],
        scenarios: scenarioCases,
        masteryRecords: progress.mastery_records,
        weakpoints: progress.weakpoints,
      },
      { mode: 'pm_study', count: 5, domain: domainId }
    );

    if (selectedIds.length > 0) {
      updateStreak();
      startSession('pm_study', selectedIds);
      setViewState('studying');
    }
  };

  const currentQuestionId = getCurrentQuestion();
  const currentScenario = currentQuestionId
    ? scenarioCases.find((s) => s.id === currentQuestionId)
    : null;

  const handleAnswer = (choiceId: string, timeMs: number) => {
    if (!currentScenario || !currentQuestionId) return;
    const isCorrect = choiceId === currentScenario.correct_choice_id;
    answerQuestion(currentQuestionId, choiceId, isCorrect, timeMs);
    setLastAnswer({ choiceId, correct: isCorrect });
    setViewState('result');
  };

  const handleNext = () => {
    const hasNext = nextQuestion();
    if (hasNext) {
      setViewState('studying');
      setLastAnswer(null);
    } else {
      const reward = completeSession();
      setSessionReward(reward);
      setViewState('session_complete');
    }
  };

  // Scenario type labels
  const scenarioTypeLabels: Record<string, string> = {
    incident_response: 'インシデント対応',
    log_analysis: 'ログ分析',
    architecture_review: 'アーキテクチャレビュー',
    procedure_ordering: '手順並び替え',
    design_judgment: '設計判断',
    risk_assessment: 'リスク評価',
    policy_evaluation: 'ポリシー評価',
    forensics: 'フォレンジック',
  };

  if (viewState === 'case_select') {
    return (
      <div className="flex-1 flex flex-col">
        <Header title="午後対策" showBack />
        <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
          <Card onClick={() => startScenarioStudy()} className="mb-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-cyber-50">全ケースからランダム</h3>
                <p className="text-xs text-cyber-400">5ケースを出題</p>
              </div>
              <Badge text={`${scenarioCases.length}件`} variant="purple" />
            </div>
          </Card>

          <h3 className="text-sm font-bold text-cyber-300 mb-3">分野別ケース</h3>
          <div className="space-y-2">
            {DOMAINS.filter((d) => {
              return scenarioCases.some((s) => s.domain === d.id);
            }).map((domain) => {
              const domainCases = scenarioCases.filter((s) => s.domain === domain.id);
              const masteryCount = domainCases.filter(
                (s) =>
                  progress.mastery_records[s.id] &&
                  progress.mastery_records[s.id].level !== 'unlearned'
              ).length;

              return (
                <Card
                  key={domain.id}
                  onClick={() => startScenarioStudy(domain.id as DomainId)}
                  className="animate-fade-in"
                >
                  <div className="flex items-center gap-3">
                    <DomainIcon domainId={domain.id} />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-cyber-100 truncate">
                        {domain.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <ProgressBar
                          value={masteryCount}
                          max={Math.max(domainCases.length, 1)}
                          color="purple"
                          size="sm"
                        />
                        <span className="text-[10px] text-cyber-400 flex-shrink-0">
                          {domainCases.length}件
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <h3 className="text-sm font-bold text-cyber-300 mt-6 mb-3">シナリオタイプ別</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(scenarioTypeLabels).map(([type, label]) => {
              const count = scenarioCases.filter((s) => s.scenario_type === type).length;
              if (count === 0) return null;
              return (
                <Badge key={type} text={`${label} (${count})`} variant="purple" size="md" />
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (!currentSession || !currentScenario) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-cyber-400">ケースを準備中...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Header title="午後対策" showBack />

      {viewState === 'studying' && (
        <QuestionCard
          question={currentScenario}
          questionNumber={currentSession.current_index + 1}
          totalQuestions={currentSession.questions.length}
          onAnswer={handleAnswer}
          isScenario
        />
      )}

      {viewState === 'result' && lastAnswer && (
        <ResultPanel
          question={currentScenario}
          selectedChoiceId={lastAnswer.choiceId}
          isCorrect={lastAnswer.correct}
          onNext={handleNext}
          isLast={currentSession.current_index >= currentSession.questions.length - 1}
          isScenario
        />
      )}

      {viewState === 'session_complete' && (
        <SessionResult
          answers={currentSession.answers}
          xpEarned={sessionReward.xpEarned}
          coinsEarned={sessionReward.coinsEarned}
          onFinish={() => {
            setViewState('case_select');
            navigate('/pm-study');
          }}
        />
      )}
    </div>
  );
}
