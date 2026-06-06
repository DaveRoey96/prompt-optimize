import type { Strategy, StrategyResult, OptimizationContext } from '../types/index.js';

/**
 * Add Chain-of-Thought / step-by-step reasoning directive.
 */
export const cotStrategy: Strategy = {
  id: 'chain-cot',
  name: 'Chain: Step-by-Step Reasoning',
  description: 'Adds chain-of-thought instructions for better reasoning output',
  category: 'chain',

  async optimize(input: string, ctx?: OptimizationContext): Promise<StrategyResult> {
    const taskType = ctx?.taskType ?? 'generic';

    // Only useful for reasoning-heavy tasks
    const reasoningTasks = new Set(['reasoning', 'classification', 'extraction', 'code', 'generic']);
    if (!reasoningTasks.has(taskType)) {
      return { optimizedPrompt: input, changes: [], confidence: 0.15, strategyId: cotStrategy.id };
    }

    // Skip if already has CoT
    if (/(step[- ]by[- ]step|think through|reason through|chain.of.thought|let's think|first.*then.*finally|show your (work|reasoning))/i.test(input)) {
      return { optimizedPrompt: input, changes: [], confidence: 0.1, strategyId: cotStrategy.id };
    }

    const cotDirective = 'Think through this step-by-step. Show your reasoning before giving the final answer.';
    const result = `${input.trimEnd()}\n\n${cotDirective}`;

    return {
      optimizedPrompt: result,
      changes: ['Added chain-of-thought directive'],
      confidence: 0.85,
      strategyId: cotStrategy.id,
    };
  },
};
