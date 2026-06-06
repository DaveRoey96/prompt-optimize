import { describe, it, expect } from 'vitest';
import { PromptOptimizer } from '../core/optimizer.js';
import { allStrategies } from '../strategies/index.js';
import { scorePrompt } from '../core/scorer.js';
import { analyzePrompt, detectTaskType } from '../core/analyzer.js';

describe('scorePrompt', () => {
  it('gives low scores to very short prompts', () => {
    const score = scorePrompt('hi');
    expect(score.overall).toBeLessThan(0.5);
  });

  it('gives higher scores to well-structured prompts', () => {
    const prompt = `## Context\nYou are a senior Python developer.\n\n## Instructions\nWrite a function that sorts a list of dictionaries by a given key.\n\n## Constraints\n- Must be type-annotated\n- Must handle empty lists\n\n## Output Format\nProvide the code in a Python code block with docstring.`;
    const score = scorePrompt(prompt);
    expect(score.overall).toBeGreaterThan(0.4);
    expect(score.structure).toBeGreaterThan(0.5);
  });

  it('penalizes vague language', () => {
    const vague = 'write something about stuff and things whatever etc';
    const specific = 'Write a 500-word article about renewable energy for a general audience. Use a professional tone. Include 3 key statistics.';
    const vagueScore = scorePrompt(vague);
    const specificScore = scorePrompt(specific);
    expect(specificScore.specificity).toBeGreaterThan(vagueScore.specificity);
  });
});

describe('analyzePrompt', () => {
  it('flags very short prompts as critical', () => {
    const findings = analyzePrompt('do it');
    expect(findings.some(f => f.severity === 'critical')).toBe(true);
  });

  it('returns findings for low-scoring dimensions', () => {
    const findings = analyzePrompt('write about AI');
    expect(findings.length).toBeGreaterThan(0);
  });
});

describe('detectTaskType', () => {
  it('detects classification tasks', () => {
    expect(detectTaskType('Classify these emails as spam or not spam')).toBe('classification');
  });

  it('detects code tasks', () => {
    expect(detectTaskType('Write a Python function that reverses a string')).toBe('code');
  });

  it('detects summarization tasks', () => {
    expect(detectTaskType('Summarize this article about climate change')).toBe('summarization');
  });

  it('returns generic for ambiguous prompts', () => {
    expect(detectTaskType('do stuff')).toBe('generic');
  });
});

describe('PromptOptimizer', () => {
  it('optimizes a simple prompt and improves the score', async () => {
    const optimizer = new PromptOptimizer({ maxStrategies: 5 }, allStrategies);
    const result = await optimizer.optimize('write about AI');

    expect(result.optimized).not.toBe(result.original);
    expect(result.steps.length).toBeGreaterThan(0);
    expect(result.improvementScore).toBeGreaterThanOrEqual(0);
  });

  it('respects maxStrategies config', async () => {
    const optimizer = new PromptOptimizer({ maxStrategies: 2 }, allStrategies);
    const result = await optimizer.optimize('write a blog post about machine learning');

    expect(result.steps.length).toBeLessThanOrEqual(2);
  });

  it('does not break well-structured prompts', async () => {
    const good = `You are an expert Python developer.\n\nWrite a function that sorts a list by a key.\n\nConstraints:\n- Type-annotated\n- Handle empty lists`;
    const optimizer = new PromptOptimizer({}, allStrategies);
    const result = await optimizer.optimize(good);

    // Should still have the core content
    expect(result.optimized).toContain('Python');
    expect(result.optimized).toContain('sorts');
  });

  it('can score and analyze without optimizing', () => {
    const optimizer = new PromptOptimizer({}, allStrategies);
    const score = optimizer.score('write a poem');
    expect(score.overall).toBeGreaterThan(0);

    const findings = optimizer.analyze('write a poem');
    expect(Array.isArray(findings)).toBe(true);
  });
});

describe('strategies', () => {
  it('role strategy adds a persona', async () => {
    const optimizer = new PromptOptimizer({ strategies: ['role-persona'], maxStrategies: 1 }, allStrategies);
    const result = await optimizer.optimize('write about AI');
    expect(result.optimized).toContain('You are');
  });

  it('clarity strategy removes hedging', async () => {
    const optimizer = new PromptOptimizer({ strategies: ['clarity-directive'], maxStrategies: 1 }, allStrategies);
    const result = await optimizer.optimize('Can you please write a blog post about AI?');
    expect(result.optimized.toLowerCase()).not.toContain('can you please');
  });

  it('CoT strategy adds step-by-step', async () => {
    const optimizer = new PromptOptimizer({ strategies: ['chain-cot'], maxStrategies: 1 }, allStrategies);
    const result = await optimizer.optimize('analyze the pros and cons of remote work');
    expect(result.optimized.toLowerCase()).toContain('step-by-step');
  });
});
