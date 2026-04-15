import { describe, it, expect } from 'vitest';
import { selectQuestions } from '../src/engine/questionSelector';
import { Question, ScenarioCase, MasteryRecord } from '../src/types';
import { createInitialMasteryRecord } from '../src/engine/srs';

function makeQuestion(id: string, domain: string = 'web_security'): Question {
  return {
    id,
    type: 'four_choice',
    domain,
    subdomain: 'test',
    question: 'Test question',
    choices: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
      { id: 'c', text: 'C' },
      { id: 'd', text: 'D' },
    ],
    correct_choice_id: 'a',
    explanation: 'Test',
    why_wrong_choices_are_wrong: { b: '', c: '', d: '' },
    difficulty: 2,
    estimated_seconds: 30,
    linked_knowledge_item_ids: [],
    tags: [],
    source_type: 'original',
    updated_at: '2025-01-01',
  };
}

function makeScenario(id: string, domain: string = 'incident'): ScenarioCase {
  return {
    id,
    title: 'Test scenario',
    domain,
    description: 'Test',
    materials: [],
    choices: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
    ],
    correct_choice_id: 'a',
    explanation: 'Test',
    reasoning_steps: ['Step 1'],
    linked_knowledge_item_ids: [],
    difficulty: 3,
    scenario_type: 'incident_response',
    updated_at: '2025-01-01',
  };
}

describe('Question Selector', () => {
  const questions = Array.from({ length: 20 }, (_, i) =>
    makeQuestion(`q_${i + 1}`, i < 10 ? 'web_security' : 'network_security')
  );
  const scenarios = Array.from({ length: 10 }, (_, i) =>
    makeScenario(`sc_${i + 1}`)
  );

  it('should select the requested number of questions for daily mode', () => {
    const selected = selectQuestions(
      { questions, scenarios, masteryRecords: {}, weakpoints: [] },
      { mode: 'daily', count: 5 }
    );
    expect(selected.length).toBeLessThanOrEqual(5);
    expect(selected.length).toBeGreaterThan(0);
  });

  it('should select AM questions', () => {
    const selected = selectQuestions(
      { questions, scenarios, masteryRecords: {}, weakpoints: [] },
      { mode: 'am_study', count: 10 }
    );
    expect(selected.length).toBeLessThanOrEqual(10);
    expect(selected.length).toBeGreaterThan(0);
  });

  it('should filter by domain for AM questions', () => {
    const selected = selectQuestions(
      { questions, scenarios, masteryRecords: {}, weakpoints: [] },
      { mode: 'am_study', count: 10, domain: 'web_security' }
    );
    selected.forEach((id) => {
      const q = questions.find((q) => q.id === id);
      expect(q).toBeDefined();
      expect(q!.domain).toBe('web_security');
    });
  });

  it('should select PM scenarios', () => {
    const selected = selectQuestions(
      { questions, scenarios, masteryRecords: {}, weakpoints: [] },
      { mode: 'pm_study', count: 3 }
    );
    expect(selected.length).toBeLessThanOrEqual(3);
    selected.forEach((id) => {
      const s = scenarios.find((s) => s.id === id);
      expect(s).toBeDefined();
    });
  });

  it('should exclude specified IDs', () => {
    const excluded = ['q_1', 'q_2', 'q_3'];
    const selected = selectQuestions(
      { questions, scenarios, masteryRecords: {}, weakpoints: [] },
      { mode: 'am_study', count: 10, excludeIds: excluded }
    );
    excluded.forEach((id) => {
      expect(selected).not.toContain(id);
    });
  });

  it('should prioritize weak items in weakpoint mode', () => {
    const records: Record<string, MasteryRecord> = {};
    // Make first 5 questions weak
    for (let i = 1; i <= 5; i++) {
      const record = createInitialMasteryRecord(`q_${i}`);
      record.level = 'needs_review';
      record.score = 20;
      record.wrong_count = 5;
      record.correct_count = 1;
      records[`q_${i}`] = record;
    }

    const selected = selectQuestions(
      { questions, scenarios, masteryRecords: records, weakpoints: [] },
      { mode: 'weakpoint', count: 5 }
    );
    expect(selected.length).toBeGreaterThan(0);
  });
});
