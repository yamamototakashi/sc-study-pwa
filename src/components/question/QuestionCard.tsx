import { useState, useRef } from 'react';
import { Question, ScenarioCase, Choice } from '../../types';
import { Card, Badge } from '../common';

interface QuestionCardProps {
  question: Question | ScenarioCase;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (choiceId: string, timeMs: number) => void;
  isScenario?: boolean;
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  isScenario = false,
}: QuestionCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const startTime = useRef(Date.now());

  const handleSubmit = () => {
    if (!selectedId) return;
    const timeMs = Date.now() - startTime.current;
    onAnswer(selectedId, timeMs);
  };

  const scenario = isScenario ? (question as ScenarioCase) : null;

  return (
    <div className="animate-fade-in px-4 pb-32">
      {/* Progress indicator */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-cyber-400 font-mono">
          {questionNumber} / {totalQuestions}
        </span>
        <div className="flex gap-1.5">
          {isScenario && <Badge text="午後" variant="purple" />}
          <Badge
            text={`難易度 ${'★'.repeat(question.difficulty)}`}
            variant={question.difficulty >= 4 ? 'danger' : question.difficulty >= 3 ? 'warning' : 'info'}
          />
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-cyber-600/30 rounded-full h-1 mb-6">
        <div
          className="bg-accent-primary rounded-full h-1 transition-all duration-300"
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Scenario materials */}
      {scenario?.materials && (
        <div className="mb-4 space-y-3">
          {scenario.materials.map((material, i) => (
            <Card key={i} className="bg-cyber-800/80">
              <h4 className="text-xs font-bold text-accent-primary mb-2">{material.title}</h4>
              <pre className="text-xs text-cyber-200 whitespace-pre-wrap font-sans leading-relaxed">
                {material.content}
              </pre>
            </Card>
          ))}
        </div>
      )}

      {/* Question text */}
      <div className="mb-6">
        {isScenario && scenario && (
          <h3 className="text-sm font-bold text-accent-secondary mb-2">{scenario.title}</h3>
        )}
        <p className="text-base text-cyber-50 leading-relaxed">
          {'question' in question ? question.question : (question as ScenarioCase).description}
        </p>
      </div>

      {/* Choices */}
      <div className="space-y-3 mb-6">
        {question.choices.map((choice: Choice) => (
          <button
            key={choice.id}
            onClick={() => setSelectedId(choice.id)}
            className={`
              w-full text-left p-4 rounded-xl border-2 transition-all duration-200
              ${selectedId === choice.id
                ? 'border-accent-primary bg-accent-primary/10 text-cyber-50'
                : 'border-cyber-600/40 bg-cyber-700/40 text-cyber-200 active:border-cyber-400'
              }
            `}
          >
            <div className="flex items-start gap-3">
              <span
                className={`
                  flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold
                  ${selectedId === choice.id
                    ? 'bg-accent-primary text-cyber-900'
                    : 'bg-cyber-600 text-cyber-300'
                  }
                `}
              >
                {choice.id.toUpperCase()}
              </span>
              <span className="text-sm leading-relaxed pt-0.5">{choice.text}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Submit button */}
      <div className="fixed bottom-20 left-0 right-0 px-4 pb-2">
        <div className="max-w-lg mx-auto">
          <button
            onClick={handleSubmit}
            disabled={!selectedId}
            className={`
              w-full py-3.5 rounded-xl font-bold text-base transition-all
              ${selectedId
                ? 'bg-accent-primary text-cyber-900 card-press'
                : 'bg-cyber-600 text-cyber-500 cursor-not-allowed'
              }
            `}
          >
            回答する
          </button>
        </div>
      </div>
    </div>
  );
}
