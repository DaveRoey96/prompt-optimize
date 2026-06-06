import type {
  Strategy,
  StrategyResult,
  OptimizationContext,
  OptimizationResult,
  OptimizerConfig,
  PromptScore,
} from '../types/index.js';
import { scorePrompt } from './scorer.js';
import { analyzePrompt, detectTaskType } from './analyzer.js';
import type { Finding } from './analyzer.js';

const DEFAULT_CONFIG: Required<Omit<OptimizerConfig, 'llm' | 'targetLanguage'>> & { llm: undefined; targetLanguage: undefined } = {
  strategies: 'all',
  maxStrategies: 5,
  minConfidence: 0.4,
  useLLM: false,
  llm: undefined,
  targetLanguage: undefined,
};

export class PromptOptimizer {
  private config: Required<OptimizerConfig>;
  private strategyRegistry: Map<string, Strategy> = new Map();

  constructor(config?: OptimizerConfig, strategies?: Strategy[]) {
    this.config = { ...DEFAULT_CONFIG, ...config } as Required<OptimizerConfig>;
    if (strategies) {
      for (const s of strategies) this.register(s);
    }
  }

  register(strategy: Strategy): void {
    this.strategyRegistry.set(strategy.id, strategy);
  }

  /**
   * Run the full optimization pipeline.
   */
  async optimize(rawPrompt: string, context?: OptimizationContext): Promise<OptimizationResult> {
    const prompt = rawPrompt.trim();
    const ctx: OptimizationContext = {
      ...context,
      taskType: context?.taskType ?? detectTaskType(prompt),
    };

    const beforeScore = scorePrompt(prompt);
    const findings = analyzePrompt(prompt);
    const strategies = this.selectStrategies(findings);

    let current = prompt;
    const steps: StrategyResult[] = [];

    for (const strategy of strategies) {
      const result = await strategy.optimize(current, ctx);
      if (result.confidence >= this.config.minConfidence && result.optimizedPrompt !== current) {
        current = result.optimizedPrompt;
        steps.push(result);
      }
    }

    const afterScore = scorePrompt(current);
    const improvementScore = afterScore.overall - beforeScore.overall;

    return {
      original: prompt,
      optimized: current,
      steps,
      improvementScore,
      suggestions: this.generateSuggestions(findings, beforeScore, afterScore),
      timestamp: new Date(),
    };
  }

  /**
   * Score a prompt without optimizing it.
   */
  score(prompt: string): PromptScore {
    return scorePrompt(prompt.trim());
  }

  /**
   * Analyze a prompt without optimizing it.
   */
  analyze(prompt: string): Finding[] {
    return analyzePrompt(prompt.trim());
  }

  // -- Private --

  private selectStrategies(findings: Finding[]): Strategy[] {
    const all = [...this.strategyRegistry.values()];

    if (this.config.strategies === 'all') {
      // Prioritize strategies that address the most severe findings
      const dimMap = new Map<string, Finding>();
      for (const f of findings) dimMap.set(f.dimension, f);

      return all
        .map(s => ({ s, severity: dimMap.get(s.category)?.severity ?? 'info' }))
        .sort((a, b) => {
          const order: Record<string, number> = { critical: 3, warning: 2, info: 1 };
          return (order[b.severity] ?? 0) - (order[a.severity] ?? 0);
        })
        .map(x => x.s)
        .slice(0, this.config.maxStrategies);
    }

    // Use specified strategy ids
    const wanted = new Set(this.config.strategies as string[]);
    return all.filter(s => wanted.has(s.id)).slice(0, this.config.maxStrategies);
  }

  private generateSuggestions(findings: Finding[], before: PromptScore, after: PromptScore): string[] {
    const suggestions: string[] = [];

    for (const f of findings) {
      if (f.severity === 'critical' || f.severity === 'warning') {
        suggestions.push(f.suggestion);
      }
    }

    // Additional tips based on remaining gaps
    if (after.specificity < 0.6) {
      suggestions.push('Consider adding more specific output requirements (format, length, audience)');
    }
    if (after.context < 0.5) {
      suggestions.push('Providing a concrete example can significantly improve output quality');
    }

    return [...new Set(suggestions)]; // deduplicate
  }
}
