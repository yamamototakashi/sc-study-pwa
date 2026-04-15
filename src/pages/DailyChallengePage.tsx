import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout';
import { QuestionCard, ResultPanel, SessionResult } from '../components/question';
import { useDataStore } from '../stores/dataStore';
import { useUserStore } from '../stores/userStore';
import { selectQuestions } from '../engine';

type Phase = 'answering' | 'result' | 'session_complete';

export function DailyChallengePage() {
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

  const [phase, setPhase] = useState<Phase>('answering');
  const [lastAnswer, setLastAnswer] = useState<{
    choiceId: string;
    correct: boolean;
  } | null>(null);
  const [sessionReward, setSessionReward] = useState<{
    xpEarned: number;
    coinsEarned: number;
  }>({ xpEarned: 0, coinsEarned: 0 });

  useEffect(() => {
    if (!currentSession) {
      const count = progress.settings.daily_question_count;
      const selectedIds = selectQuestions(
        {
          questions,
          scenarios: scenarioCases,
          masteryRecords: progress.mastery_records,
          weakpoints: progress.weakpoints,
        },
        { mode: 'daily', count }
      );

      if (selectedIds.length > 0) {
        updateStreak();
        startSession('daily', selectedIds);
      }
    }
  }, []);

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
    setPhase('result');
  };

  const handleNext = () => {
    const hasNext = nextQuestion();
    if (hasNext) {
      setPhase('answering');
      setLastAnswer(null);
    } else {
      const reward = completeSession();
      setSessionReward(reward);
      setPhase('session_complete');
    }
  };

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
      <Header title="デイリーチャレンジ" showBack />

      {phase === 'answering' && (
        <QuestionCard
          question={currentQuestion}
          questionNumber={currentSession.current_index + 1}
          totalQuestions={currentSession.questions.length}
          onAnswer={handleAnswer}
          isScenario={isScenario}
        />
      )}

      {phase === 'result' && lastAnswer && (
        <ResultPanel
          question={currentQuestion}
          selectedChoiceId={lastAnswer.choiceId}
          isCorrect={lastAnswer.correct}
          onNext={handleNext}
          isLast={currentSession.current_index >= currentSession.questions.length - 1}
          isScenario={isScenario}
        />
      )}

      {phase === 'session_complete' && currentSession && (
        <SessionResult
          answers={currentSession.answers}
          xpEarned={sessionReward.xpEarned}
          coinsEarned={sessionReward.coinsEarned}
          onFinish={() => navigate('/')}
        />
      )}
    </div>
  );
}
