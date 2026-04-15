import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common';
import { useUserStore } from '../stores/userStore';

const STEPS = [
  {
    title: 'SC防衛ラボへようこそ',
    description:
      '情報処理安全確保支援士試験の合格を目指す、ゲーム性のある本格学習アプリです。毎日少しずつ、確実に力をつけましょう。',
    icon: '🛡',
  },
  {
    title: '午前対策と午後対策',
    description:
      '午前対策では用語・知識・技術要素を定着させます。午後対策ではケーススタディで判断力を鍛えます。両方がリンクし、「なぜその知識が必要か」を実感できます。',
    icon: '📝',
  },
  {
    title: '弱点を自動検出',
    description:
      '間違えた問題は自動で記録され、苦手分野として可視化されます。苦手克服モードで集中的に補強できます。',
    icon: '🎯',
  },
  {
    title: 'ランクアップで成長を実感',
    description:
      '学習を続けるとXPが貯まり、「見習いオペレーター」から「支援士マスター」までランクアップ。バッジやコインも獲得できます。',
    icon: '⭐',
  },
  {
    title: '注意事項',
    description:
      'このアプリは個人学習支援ツールです。合格を保証するものではありません。試験制度の最新情報は必ずIPAの公式サイトでご確認ください。',
    icon: '⚠',
  },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);

  const handleComplete = () => {
    completeOnboarding();
    navigate('/');
  };

  const current = STEPS[step];

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm animate-fade-in" key={step}>
        {/* Step indicator */}
        <div className="flex justify-center gap-2 mb-8">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === step ? 'bg-accent-primary' : i < step ? 'bg-accent-primary/40' : 'bg-cyber-600'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">{current.icon}</div>
          <h2 className="text-xl font-bold text-cyber-50 mb-3">{current.title}</h2>
          <p className="text-sm text-cyber-300 leading-relaxed">{current.description}</p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          {step < STEPS.length - 1 ? (
            <>
              <Button fullWidth onClick={() => setStep(step + 1)}>
                次へ
              </Button>
              <Button fullWidth variant="ghost" onClick={handleComplete}>
                スキップ
              </Button>
            </>
          ) : (
            <Button fullWidth onClick={handleComplete}>
              学習を始める
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
