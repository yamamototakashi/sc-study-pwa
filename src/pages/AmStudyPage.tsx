import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout';
import { Card, Badge, DomainIcon, ProgressBar } from '../components/common';
import { QuestionCard, ResultPanel, SessionResult } from '../components/question';
import { useDataStore } from '../stores/dataStore';
import { useUserStore } from '../stores/userStore';
import { selectQuestions } from '../engine';
import { DOMAINS, DomainId } from '../types';

type ViewState = 'domain_select' | 'studying' | 'result' | 'session_complete';

export function AmStudyPage() {
  const navigate = useNavigate();
  const { questions } = useDataStore();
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
    currentSession?.mode === 'am_study' ? 'studying' : 'domain_select'
  );
  const [lastAnswer, setLastAnswer] = useState<{ choiceId: string; correct: boolean } | null>(null);
  const [sessionReward, setSessionReward] = useState({ xpEarned: 0, coinsEarned: 0 });

  const startDomainStudy = (domainId?: DomainId) => {
    const selectedIds = selectQuestions(
      {
        questions,
        scenarios: [],
        masteryRecords: progress.mastery_records,
        weakpoints: progress.weakpoints,
      },
      { mode: 'am_study', count: 10, domain: domainId }
    );

    if (selectedIds.length > 0) {
      updateStreak();
      startSession('am_study', selectedIds);
      setViewState('studying');
    }
  };

  const currentQuestionId = getCurrentQuestion();
  const currentQuestion = currentQuestionId
    ? questions.find((q) => q.id === currentQuestionId)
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

  // Domain selection view
  if (viewState === 'domain_select') {
    return (
      <div className="flex-1 flex flex-col">
        <Header title="午前対策" showBack />
        <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
          {/* All domains button */}
          <Card onClick={() => startDomainStudy()} className="mb-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-cyber-50">全分野ミックス</h3>
                <p className="text-xs text-cyber-400">SRSに基づき最適な10問を出題</p>
              </div>
              <Badge text={`${questions.length}問`} variant="info" />
            </div>
          </Card>

          <h3 className="text-sm font-bold text-cyber-300 mb-3">分野別</h3>
          <div className="space-y-2">
            {DOMAINS.filter((d) => d.id !== 'pm_comprehensive').map((domain) => {
              const domainQuestions = questions.filter((q) => q.domain === domain.id);
              const masteryCount = domainQuestions.filter(
                (q) =>
                  progress.mastery_records[q.id] &&
                  progress.mastery_records[q.id].level !== 'unlearned'
              ).length;

              return (
                <Card
                  key={domain.id}
                  onClick={() => startDomainStudy(domain.id as DomainId)}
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
                          max={Math.max(domainQuestions.length, 1)}
                          color="cyan"
                          size="sm"
                        />
                        <span className="text-[10px] text-cyber-400 flex-shrink-0">
                          {domainQuestions.length}問
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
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

  return (
    <div className="flex-1 flex flex-col">
      <Header title="午前対策" showBack />

      {viewState === 'studying' && (
        <QuestionCard
          question={currentQuestion}
          questionNumber={currentSession.current_index + 1}
          totalQuestions={currentSession.questions.length}
          onAnswer={handleAnswer}
        />
      )}

      {viewState === 'result' && lastAnswer && (
        <ResultPanel
          question={currentQuestion}
          selectedChoiceId={lastAnswer.choiceId}
          isCorrect={lastAnswer.correct}
          onNext={handleNext}
          isLast={currentSession.current_index >= currentSession.questions.length - 1}
        />
      )}

      {viewState === 'session_complete' && (
        <SessionResult
          answers={currentSession.answers}
          xpEarned={sessionReward.xpEarned}
          coinsEarned={sessionReward.coinsEarned}
          onFinish={() => {
            setViewState('domain_select');
            navigate('/am-study');
          }}
        />
      )}
    </div>
  );
}
