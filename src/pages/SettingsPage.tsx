import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout';
import { Card, Badge } from '../components/common';
import { useUserStore } from '../stores/userStore';
import { useDataStore } from '../stores/dataStore';

export function SettingsPage() {
  const navigate = useNavigate();
  const { progress, updateSettings, resetProgress } = useUserStore();
  const { versionInfo } = useDataStore();

  const handleReset = () => {
    if (window.confirm('学習データをすべてリセットしますか？この操作は取り消せません。')) {
      resetProgress();
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <Header title="設定" showBack />
      <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
        {/* Study settings */}
        <h3 className="text-xs font-bold text-cyber-400 uppercase mb-2">学習設定</h3>
        <Card className="mb-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-cyber-100">デイリー出題数</p>
                <p className="text-xs text-cyber-400">1日あたりの問題数</p>
              </div>
              <select
                value={progress.settings.daily_question_count}
                onChange={(e) =>
                  updateSettings({ daily_question_count: Number(e.target.value) })
                }
                className="bg-cyber-600 text-cyber-100 rounded-lg px-3 py-1.5 text-sm border border-cyber-500"
              >
                <option value={5}>5問</option>
                <option value={10}>10問</option>
                <option value={15}>15問</option>
                <option value={20}>20問</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-cyber-100">効果音</p>
                <p className="text-xs text-cyber-400">正誤時の効果音</p>
              </div>
              <button
                onClick={() => updateSettings({ sound_enabled: !progress.settings.sound_enabled })}
                className={`w-12 h-7 rounded-full transition-colors ${
                  progress.settings.sound_enabled ? 'bg-accent-primary' : 'bg-cyber-600'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    progress.settings.sound_enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </Card>

        {/* Data info */}
        <h3 className="text-xs font-bold text-cyber-400 uppercase mb-2">データ情報</h3>
        <Card className="mb-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-cyber-300">アプリバージョン</span>
              <Badge text={versionInfo?.app_version || '1.0.0'} variant="info" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-cyber-300">データバージョン</span>
              <Badge text={versionInfo?.data_version || '-'} variant="default" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-cyber-300">最終更新</span>
              <span className="text-sm text-cyber-400">{versionInfo?.last_data_update || '-'}</span>
            </div>
          </div>
        </Card>

        {/* Navigation links */}
        <h3 className="text-xs font-bold text-cyber-400 uppercase mb-2">その他</h3>
        <div className="space-y-2 mb-4">
          <Card onClick={() => navigate('/plan')} className="animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-sm text-cyber-100">学習計画</span>
              <svg className="w-4 h-4 text-cyber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Card>
          <Card onClick={() => navigate('/updates')} className="animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-sm text-cyber-100">データ更新情報</span>
              <svg className="w-4 h-4 text-cyber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Card>
          <Card onClick={() => navigate('/disclaimer')} className="animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-sm text-cyber-100">注意事項・免責</span>
              <svg className="w-4 h-4 text-cyber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Card>
        </div>

        {/* Danger zone */}
        <h3 className="text-xs font-bold text-red-400 uppercase mb-2">データ管理</h3>
        <Card className="mb-4">
          <button
            onClick={handleReset}
            className="w-full text-left text-sm text-accent-danger"
          >
            学習データをリセット
          </button>
          <p className="text-xs text-cyber-500 mt-1">すべての進捗・マスタリーが消去されます</p>
        </Card>
      </div>
    </div>
  );
}
