import type { Strategy, StrategyResult, OptimizationContext } from '../types/index.js';

/**
 * Add meta-prompting / self-reflection directive.
 */
export const metaStrategy: Strategy = {
  id: 'meta-reflection',
  name: 'Meta: Self-Reflection',
  description: 'Adds self-reflection and quality check instructions',
  category: 'meta',

  async optimize(input: string, _ctx?: OptimizationContext): Promise<StrategyResult> {
    // Skip if already has self-reflection
    if (/(self.check|review your|double.check|verify|validate your|reflect|re-examine|before (submit|final|respond)|quality check)/i.test(input)) {
      return { optimizedPrompt: input, changes: [], confidence: 0.15, strategyId: metaStrategy.id };
    }

    const reflectionBlock = `Before finalizing your response:
- Review your answer for accuracy and completeness
- Ensure all constraints and requirements are met
- If you are uncertain about any part, explicitly note it`;

    const result = `${input.trimEnd()}\n\n${reflectionBlock}`;

    return {
      optimizedPrompt: result,
      changes: ['Added self-reflection / quality check directive'],
      confidence: 0.75,
      strategyId: metaStrategy.id,
    };
  },
};
