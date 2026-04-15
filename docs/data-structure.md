# データ構造説明書

## 概要

SC防衛ラボのデータは10個のJSONファイルで構成されており、アプリのロジックから完全に分離されています。

## ファイル一覧と構造

### 1. exam_meta.json — 試験メタ情報

```typescript
interface ExamMeta {
  exam_id: string;           // 試験ID
  exam_name: string;         // 試験名（日本語）
  exam_name_en: string;      // 試験名（英語）
  organizer: string;         // 実施機関
  official_url: string;      // 公式URL
  sections: ExamSection[];   // 試験区分
  disclaimer: string;        // 免責事項
  last_updated: string;      // 最終更新日
}
```

### 2. syllabus_map.json — シラバス構成

```typescript
interface SyllabusMap {
  version: string;
  domains: {
    id: string;              // 分野ID
    name: string;            // 分野名
    subdomains: {
      id: string;            // 小分野ID
      name: string;          // 小分野名
      keywords: string[];    // キーワード群
      representative_topics: string[];  // 代表的テーマ
    }[];
  }[];
}
```

### 3. knowledge_items.json — 知識項目

```typescript
interface KnowledgeItem {
  id: string;                    // ki_001
  domain: string;                // 分野ID
  subdomain: string;             // 小分野ID
  title: string;                 // タイトル
  summary: string;               // 一言要約
  explanation: string;           // 詳細説明
  why_important: string;         // なぜ重要か
  common_mistake: string;        // よくある間違い
  related_terms: string[];       // 関連用語ID
  related_questions: string[];   // 関連問題ID
  difficulty: 1 | 2 | 3 | 4 | 5;
  mastery_weight: number;        // 習熟度への影響重み
  updated_at: string;
}
```

### 4. term_cards.json — 用語カード

```typescript
interface TermCard {
  id: string;                    // term_001
  term: string;                  // 用語名
  reading: string;               // 読み
  domain: string;                // 分野ID
  subdomain: string;             // 小分野ID
  short_definition: string;      // 一言定義
  detailed_explanation: string;  // 詳細説明
  exam_tip: string;              // 試験のポイント
  practical_meaning: string;     // 実務での意味
  related_terms: string[];       // 関連用語ID
  difficulty: 1 | 2 | 3 | 4 | 5;
  updated_at: string;
}
```

### 5. question_bank.json — 午前型問題

```typescript
interface Question {
  id: string;                    // q_001
  type: QuestionType;            // four_choice 等
  domain: string;                // 分野ID
  subdomain: string;             // 小分野ID
  question: string;              // 問題文
  choices: Choice[];             // 選択肢配列
  correct_choice_id: string;     // 正解ID
  explanation: string;           // 解説
  why_wrong_choices_are_wrong: Record<string, string>;  // 誤答理由
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimated_seconds: number;     // 想定回答時間
  linked_knowledge_item_ids: string[];  // 関連知識ID
  tags: string[];                // タグ
  source_type: string;           // original | inspired | educational
  updated_at: string;
}
```

### 6. scenario_cases.json — 午後型ケース

```typescript
interface ScenarioCase {
  id: string;                    // sc_001
  title: string;                 // ケースタイトル
  domain: string;                // 分野ID
  description: string;           // ケース説明
  materials: ScenarioMaterial[]; // 資料（ログ、設定等）
  choices: Choice[];             // 選択肢
  correct_choice_id: string;     // 正解ID
  explanation: string;           // 解説
  reasoning_steps: string[];     // 判断根拠ステップ
  linked_knowledge_item_ids: string[];  // 関連知識ID
  difficulty: 1 | 2 | 3 | 4 | 5;
  scenario_type: ScenarioType;   // incident_response 等
  updated_at: string;
}
```

### 7. weakpoint_tags.json — 弱点タグ

```typescript
interface WeakpointTag {
  id: string;                    // wt_sql_injection
  name: string;                  // タグ名
  category: string;              // domain | term | attack | perspective | difficulty
  description: string;           // 説明
}
```

### 8. glossary.json — 用語集

```typescript
interface GlossaryEntry {
  id: string;                    // gl_001
  term: string;                  // 用語
  reading: string;               // 読み
  definition: string;            // 定義
  category: string;              // カテゴリ
}
```

### 9. study_plan.json — 学習計画

```typescript
interface StudyPlan {
  version: string;
  weekly_targets: WeeklyTarget[];   // 週別目標
  milestones: Milestone[];          // マイルストーン
}
```

### 10. version.json — バージョン情報

```typescript
interface VersionInfo {
  app_version: string;
  data_version: string;
  last_data_update: string;
  changelog: ChangelogEntry[];
}
```

## 分野ID一覧

| ID | 名前 |
|----|------|
| network_security | ネットワークセキュリティ |
| web_security | Webセキュリティ |
| auth | 認証・認可 |
| cryptography | 暗号 |
| os_middleware | OS/ミドルウェア/エンドポイント |
| malware | マルウェア |
| vulnerability | 脆弱性管理 |
| secure_dev | セキュア開発 |
| log_siem | ログ監視/SIEM |
| incident | インシデント対応 |
| risk | リスクマネジメント |
| organization | 組織的対策 |
| law_standard | 法令・ガイドライン・標準 |
| cloud | クラウドセキュリティ |
| zero_trust | ゼロトラスト/ID管理 |
| outsourcing | 委託先管理 |
| bcp | 事業継続/バックアップ/復旧 |
| pm_comprehensive | 午後シナリオ総合判断 |

## データ更新手順

1. 対象のJSONファイルを編集
2. IDの一意性を確認
3. `version.json` の `data_version` を更新
4. `changelog` にエントリを追加
5. ビルド・デプロイ
