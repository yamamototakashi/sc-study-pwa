import { useState, useMemo } from 'react';
import { Header } from '../components/layout';
import { Card, Badge, MasteryBadge, DomainIcon } from '../components/common';
import { useDataStore } from '../stores/dataStore';
import { useUserStore } from '../stores/userStore';
import { DOMAINS, TermCard } from '../types';

export function EncyclopediaPage() {
  const { termCards } = useDataStore();
  const { getMasteryRecord } = useUserStore();
  const [search, setSearch] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<TermCard | null>(null);

  const filteredTerms = useMemo(() => {
    let terms = termCards;
    if (selectedDomain) {
      terms = terms.filter((t) => t.domain === selectedDomain);
    }
    if (search) {
      const lower = search.toLowerCase();
      terms = terms.filter(
        (t) =>
          t.term.toLowerCase().includes(lower) ||
          t.reading.includes(lower) ||
          t.short_definition.includes(lower)
      );
    }
    return terms;
  }, [termCards, selectedDomain, search]);

  if (selectedTerm) {
    const mastery = getMasteryRecord(selectedTerm.id);
    return (
      <div className="flex-1 flex flex-col">
        <Header title={selectedTerm.term} showBack />
        <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
          <div className="animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
              <DomainIcon domainId={selectedTerm.domain} showLabel />
              <MasteryBadge level={mastery.level} />
            </div>

            <Card className="mb-3">
              <h3 className="text-xs font-bold text-accent-primary mb-1">一言要約</h3>
              <p className="text-sm text-cyber-100">{selectedTerm.short_definition}</p>
            </Card>

            <Card className="mb-3">
              <h3 className="text-xs font-bold text-accent-primary mb-1">詳細説明</h3>
              <p className="text-sm text-cyber-200 leading-relaxed">
                {selectedTerm.detailed_explanation}
              </p>
            </Card>

            <Card className="mb-3">
              <h3 className="text-xs font-bold text-amber-400 mb-1">試験で問われやすい点</h3>
              <p className="text-sm text-cyber-200 leading-relaxed">{selectedTerm.exam_tip}</p>
            </Card>

            <Card className="mb-3">
              <h3 className="text-xs font-bold text-accent-success mb-1">実務での意味</h3>
              <p className="text-sm text-cyber-200 leading-relaxed">
                {selectedTerm.practical_meaning}
              </p>
            </Card>

            {selectedTerm.related_terms.length > 0 && (
              <Card className="mb-3">
                <h3 className="text-xs font-bold text-cyber-300 mb-2">関連用語</h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedTerm.related_terms.map((rtId) => {
                    const rt = termCards.find((t) => t.id === rtId);
                    return rt ? (
                      <button
                        key={rtId}
                        onClick={() => setSelectedTerm(rt)}
                        className="px-2 py-1 bg-cyber-600/50 rounded-lg text-xs text-accent-primary hover:bg-cyber-500/50"
                      >
                        {rt.term}
                      </button>
                    ) : null;
                  })}
                </div>
              </Card>
            )}

            <div className="flex gap-1.5 flex-wrap mb-4">
              <Badge text={`難易度 ${'★'.repeat(selectedTerm.difficulty)}`} variant="info" />
              <Badge text={selectedTerm.reading} variant="default" />
            </div>

            <button
              onClick={() => setSelectedTerm(null)}
              className="w-full py-3 rounded-xl font-bold text-base bg-cyber-600 text-cyber-100 card-press"
            >
              一覧に戻る
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Header title="セキュリティ知識図鑑" />
      <div className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="用語を検索..."
            className="w-full px-4 py-2.5 rounded-xl bg-cyber-700 border border-cyber-600/50 text-cyber-50 placeholder:text-cyber-500 focus:outline-none focus:border-accent-primary/50 text-sm"
          />
        </div>

        {/* Domain filter */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 no-scrollbar">
          <button
            onClick={() => setSelectedDomain(null)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              !selectedDomain
                ? 'bg-accent-primary text-cyber-900'
                : 'bg-cyber-700 text-cyber-300'
            }`}
          >
            全て
          </button>
          {DOMAINS.filter((d) => d.id !== 'pm_comprehensive').map((domain) => (
            <button
              key={domain.id}
              onClick={() => setSelectedDomain(domain.id)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                selectedDomain === domain.id
                  ? 'bg-accent-primary text-cyber-900'
                  : 'bg-cyber-700 text-cyber-300'
              }`}
            >
              {domain.icon} {domain.name}
            </button>
          ))}
        </div>

        {/* Terms count */}
        <p className="text-xs text-cyber-400 mb-3">{filteredTerms.length}件</p>

        {/* Terms list */}
        <div className="space-y-2">
          {filteredTerms.map((term) => {
            const mastery = getMasteryRecord(term.id);
            return (
              <Card
                key={term.id}
                onClick={() => setSelectedTerm(term)}
                className="animate-fade-in"
              >
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-medium text-cyber-50 truncate">{term.term}</h4>
                    <p className="text-xs text-cyber-400 truncate mt-0.5">
                      {term.short_definition}
                    </p>
                  </div>
                  <MasteryBadge level={mastery.level} />
                </div>
              </Card>
            );
          })}
        </div>

        {filteredTerms.length === 0 && (
          <div className="text-center py-8">
            <p className="text-cyber-400">該当する用語がありません</p>
          </div>
        )}
      </div>
    </div>
  );
}
