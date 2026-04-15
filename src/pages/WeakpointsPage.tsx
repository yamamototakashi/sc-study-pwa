import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout';
import { Card, Badge, ProgressBar, DomainIcon } from '../components/common';
import { QuestionCard, ResultPanel, SessionResult } from '../components/question';
import { useDataStore } from '../stores/dataStore';
import { useUserStore } from '../stores/userStore';
import { DOMAINS, MasteryRecord } from '../types';

type ViewState = 'overview' | 'studying' | 'result' | 'session_complete';

export function WeakpointsPage() {
  const navigate = useNavigate();
  const { questions, scenarioCases } = useDataStore();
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

  const [viewState, setViewState] = useState<ViewState>('overview');
  const [lastAnswer, setLastAnswer] = useState<{ choiceId: string; correct: boolean } | null>(null);
  const [sessionReward, setSessionReward] = useState({ xpEarned: 0, coinsEarned: 0 });

  // Calculate weak domains
  const weakDomains = useMemo(() => {
    const domainStats: Record<string, { correct: number; total: number; ids: string[] }> = {};

    for (const [id, record] of Object.entries(progress.mastery_records)) {
      const question = questions.find((q) => q.id === id);
      const scenario = scenarioCases.find((s) => s.id === id);
      const domain = question?.domain || scenario?.domain;
      if (!domain) continue;

      if (!domainStats[domain]) domainStats[domain] = { correct: 0, total: 0, ids: [] };
      domainStats[domain].total += record.correct_count + record.wrong_count;
      domainStats[domain].correct += record.correct_count;
      if (record.level === 'needs_review' || record.score < 50) {
        domainStats[domain].ids.push(id);
      }
    }

    return Object.entries(domainStats)
      .map(([domain, stats]) => ({
        domain,
        accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
        weakCount: stats.ids.length,
        weakIds: stats.ids,
        total: stats.total,
      }))
      .filter((d) => d.weakCount > 0)
      .sort((a, b) => a.accuracy - b.accuracy);
  }, [progress.mastery_records, questions, scenarioCases]);

  // Get all weak question IDs
  const allWeakIds = useMemo(() => {
    return Object.entries(progress.mastery_records)
      .filter(([, r]) => r.level === 'needs_review' || r.score < 50)
      .sort(([, a], [, b]) => a.score - b.score)
      .map(([id]) => id);
  }, [progress.mastery_records]);

  const startWeakpointStudy = (ids?: string[]) => {
    const targetIds = ids || allWeakIds;
    const selected = targetIds.slice(0, 10);

    if (selected.length > 0) {
      updateStreak();
      startSession('weakpoint', selected);
      setViewState('studying');
    }
  };

  const currentQuestionId = getCurrentQuestion();
  const currentQuestion = currentQuestionId
    ? questions.find((q) => q.id === currentQuestionId) ||
      scenarioCases.find((s) => s.id === currentQuestionId)
    : null;

  const handleAnswer = (choiceId: string, timeMs: number) => {
    if (!currentQuestion || !currentQuestionId) return;
    const isCorrect = choiceId === currentQuestion.correct_choice_id;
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

  if (viewState === 'overview') {
    return (
      <div className="flex-1 flex flex-col">
        <Header title="苦手克服" showBack />
        <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
          {allWeakIds.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🎉</div>
              <h3 className="text-lg font-bold text-cyber-50 mb-2">苦手項目はありません</h3>
              <p className="text-sm text-cyber-400">
                学習を進めると、間違えた問題がここに表示されます
              </p>
            </div>
          ) : (
            <>
              <Card
                onClick={() => startWeakpointStudy()}
                className="mb-4 animate-fade-in"
                glow
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-cyber-50">苦手問題に挑戦</h3>
                    <p className="text-xs text-cyber-400">{allWeakIds.length}問の弱点を克服</p>
                  </div>
                  <Badge text="おすすめ" variant="warning" />
                </div>
              </Card>

              <h3 className="text-sm font-bold text-cyber-300 mb-3">分野別の弱点</h3>
              <div className="space-y-2">
                {weakDomains.map(({ domain, accuracy, weakCount, weakIds }) => {
                  const domainData = DOMAINS.find((d) => d.id === domain);
                  if (!domainData) return null;

                  return (
                    <Card
                      key={domain}
                      onClick={() => startWeakpointStudy(weakIds)}
                      className="animate-fade-in"
                    >
                      <div className="flex items-center gap-3">
                        <DomainIcon domainId={domain} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium text-cyber-100 truncate">
                              {domainData.name}
                            </h4>
                            <Badge
                              text={`${weakCount}問`}
                              variant={accuracy < 40 ? 'danger' : 'warning'}
                            />
                          </div>
                          <ProgressBar
                            value={accuracy}
                            max={100}
                            color={accuracy < 40 ? 'red' : accuracy < 60 ? 'amber' : 'green'}
                            size="sm"
                            showLabel
                            label="正答率"
                          />
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (!currentSession || !currentQuestion) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-cyber-400">問題を準備中...</p>
      </div>
    );
  }

  const isScenario = 'scenario_type' in currentQuestion;

  return (
    <div className="flex-1 flex flex-col">
      <Header title="苦手克服" showBack />

      {viewState === 'studying' && (
        <QuestionCard
          question={currentQuestion}
          questionNumber={currentSession.current_index + 1}
          totalQuestions={currentSession.questions.length}
          onAnswer={handleAnswer}
          isScenario={isScenario}
        />
      )}

      {viewState === 'result' && lastAnswer && (
        <ResultPanel
          question={currentQuestion}
          selectedChoiceId={lastAnswer.choiceId}
          isCorrect={lastAnswer.correct}
          onNext={handleNext}
          isLast={currentSession.current_index >= currentSession.questions.length - 1}
          isScenario={isScenario}
        />
      )}

      {viewState === 'session_complete' && (
        <SessionResult
          answers={currentSession.answers}
          xpEarned={sessionReward.xpEarned}
          coinsEarned={sessionReward.coinsEarned}
          onFinish={() => {
            setViewState('overview');
            navigate('/weakpoints');
          }}
        />
      )}
    </div>
  );
}
