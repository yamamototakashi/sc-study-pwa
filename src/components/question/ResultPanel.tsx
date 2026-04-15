import { Question, ScenarioCase, Choice } from '../../types';
import { Card, Badge } from '../common';

interface ResultPanelProps {
  question: Question | ScenarioCase;
  selectedChoiceId: string;
  isCorrect: boolean;
  onNext: () => void;
  isLast: boolean;
  isScenario?: boolean;
}

export function ResultPanel({
  question,
  selectedChoiceId,
  isCorrect,
  onNext,
  isLast,
  isScenario = false,
}: ResultPanelProps) {
  const scenario = isScenario ? (question as ScenarioCase) : null;
  const amQuestion = !isScenario ? (question as Question) : null;

  return (
    <div className="animate-slide-up px-4 pb-32">
      {/* Result header */}
      <div className={`text-center py-6 mb-4 rounded-2xl ${isCorrect ? 'bg-emerald-900/30' : 'bg-red-900/30'}`}>
        <div className={`text-4xl mb-2`}>{isCorrect ? '○' : '×'}</div>
        <p className={`text-lg font-bold ${isCorrect ? 'text-accent-success' : 'text-accent-danger'}`}>
          {isCorrect ? '正解!' : '不正解'}
        </p>
      </div>

      {/* Choices review */}
      <div className="space-y-2 mb-4">
        {question.choices.map((choice: Choice) => {
          const isSelected = choice.id === selectedChoiceId;
          const isAnswer = choice.id === question.correct_choice_id;

          return (
            <div
              key={choice.id}
              className={`p-3 rounded-xl border-2 ${
                isAnswer
                  ? 'border-accent-success/60 bg-emerald-900/20'
                  : isSelected
                    ? 'border-accent-danger/60 bg-red-900/20'
                    : 'border-cyber-600/20 bg-cyber-700/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                    isAnswer ? 'bg-accent-success text-white' : isSelected ? 'bg-accent-danger text-white' : 'bg-cyber-600 text-cyber-400'
                  }`}
                >
                  {isAnswer ? '○' : isSelected ? '×' : choice.id.toUpperCase()}
                </span>
                <span className={`text-sm leading-relaxed pt-0.5 ${isAnswer ? 'text-cyber-50 font-medium' : 'text-cyber-300'}`}>
                  {choice.text}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Explanation */}
      <Card className="mb-4">
        <h4 className="text-sm font-bold text-accent-primary mb-2 flex items-center gap-2">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          解説
        </h4>
        <p className="text-sm text-cyber-200 leading-relaxed">{question.explanation}</p>
      </Card>

      {/* Reasoning steps for scenarios */}
      {scenario?.reasoning_steps && (
        <Card className="mb-4">
          <h4 className="text-sm font-bold text-accent-secondary mb-3 flex items-center gap-2">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            判断の根拠（ステップ）
          </h4>
          <div className="space-y-2">
            {scenario.reasoning_steps.map((step, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-accent-secondary/20 text-accent-secondary text-xs flex items-center justify-center font-bold">
                  {i + 1}
                </span>
                <p className="text-xs text-cyber-200 leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Why wrong choices are wrong (AM questions) */}
      {amQuestion?.why_wrong_choices_are_wrong && (
        <Card className="mb-4">
          <h4 className="text-sm font-bold text-amber-400 mb-3">他の選択肢が誤りである理由</h4>
          <div className="space-y-2">
            {Object.entries(amQuestion.why_wrong_choices_are_wrong).map(([choiceId, reason]) => (
              <div key={choiceId} className="flex gap-2 items-start">
                <Badge text={choiceId.toUpperCase()} variant="warning" />
                <p className="text-xs text-cyber-300 leading-relaxed">{reason}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Related info */}
      {amQuestion?.tags && amQuestion.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {amQuestion.tags.map((tag) => (
            <Badge key={tag} text={tag} variant="default" />
          ))}
        </div>
      )}

      {/* Next button */}
      <div className="fixed bottom-20 left-0 right-0 px-4 pb-2">
        <div className="max-w-lg mx-auto">
          <button
            onClick={onNext}
            className="w-full py-3.5 rounded-xl font-bold text-base bg-accent-primary text-cyber-900 card-press"
          >
            {isLast ? '結果を見る' : '次の問題へ'}
          </button>
        </div>
      </div>
    </div>
  );
}
