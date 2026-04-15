import { Header } from '../components/layout';
import { Card, Badge } from '../components/common';
import { useDataStore } from '../stores/dataStore';

export function UpdatesPage() {
  const { versionInfo } = useDataStore();

  return (
    <div className="flex-1 flex flex-col">
      <Header title="データ更新情報" showBack />
      <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
        {versionInfo?.changelog.map((entry) => (
          <Card key={entry.version} className="mb-3 animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <Badge text={`v${entry.version}`} variant="info" size="md" />
              <span className="text-xs text-cyber-400">{entry.date}</span>
            </div>
            <ul className="space-y-1">
              {entry.changes.map((change, i) => (
                <li key={i} className="text-sm text-cyber-200 flex items-start gap-2">
                  <span className="text-accent-primary mt-1">・</span>
                  {change}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
