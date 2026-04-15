import { Header } from '../components/layout';
import { Card } from '../components/common';
import { useDataStore } from '../stores/dataStore';

export function DisclaimerPage() {
  const { examMeta } = useDataStore();

  return (
    <div className="flex-1 flex flex-col">
      <Header title="注意事項" showBack />
      <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
        <Card className="mb-4 animate-fade-in border-amber-700/50">
          <h3 className="text-sm font-bold text-amber-400 mb-2">免責事項</h3>
          <p className="text-sm text-cyber-200 leading-relaxed">
            {examMeta?.disclaimer}
          </p>
        </Card>

        <Card className="mb-4 animate-fade-in">
          <h3 className="text-sm font-bold text-cyber-100 mb-2">本アプリについて</h3>
          <ul className="space-y-2 text-sm text-cyber-300 leading-relaxed">
            <li>・本アプリは個人学習を目的としたツールです</li>
            <li>・試験の合格を保証するものではありません</li>
            <li>・問題データは教育目的で再構成したものであり、過去問の丸写しではありません</li>
            <li>・試験制度・出題範囲・シラバスの最新情報は、必ずIPAの公式サイトでご確認ください</li>
            <li>・問題データは将来的に更新される可能性があります</li>
            <li>・学習データはお使いの端末にローカル保存されます。端末の変更やブラウザデータの削除により失われる場合があります</li>
          </ul>
        </Card>

        <Card className="mb-4 animate-fade-in">
          <h3 className="text-sm font-bold text-cyber-100 mb-2">対象試験</h3>
          <ul className="space-y-1 text-sm text-cyber-300">
            <li>・試験名: {examMeta?.exam_name}</li>
            <li>・実施機関: {examMeta?.organizer}</li>
          </ul>
        </Card>

        <Card className="animate-fade-in">
          <h3 className="text-sm font-bold text-accent-primary mb-2">公式情報</h3>
          <p className="text-sm text-cyber-300 leading-relaxed">
            最終的には公式の試験情報・シラバスを確認してください。
          </p>
          <p className="text-xs text-cyber-400 mt-2 break-all">
            {examMeta?.official_url}
          </p>
        </Card>
      </div>
    </div>
  );
}
