import type { Strategy, StrategyResult, OptimizationContext } from '../types/index.js';

/**
 * Add explicit constraints and guardrails when the prompt lacks them.
 */
export const constraintsStrategy: Strategy = {
  id: 'constraint-guardrails',
  name: 'Constraints: Guardrails',
  description: 'Adds explicit do/don\'t constraints and quality guardrails',
  category: 'constraint',

  async optimize(input: string, _ctx?: OptimizationContext): Promise<StrategyResult> {
    const changes: string[] = [];
    const additions: string[] = [];

    const hasNegativeConstraint = /(must not|should not|don't|never|avoid|exclude|without|do not|no )/i.test(input);
    const hasFormatConstraint = /(format|output|return|respond|json|markdown|table|list|bullet)/i.test(input);
    const hasToneConstraint = /(tone|style|voice|formal|casual|professional|friendly|academic)/i.test(input);

    if (!hasNegativeConstraint) {
      additions.push('- Do not include information not supported by the provided context');
      additions.push('- Do not speculate or fabricate data');
      changes.push('Added negative constraints (do-not rules)');
    }

    if (!hasFormatConstraint) {
      additions.push('- Provide a clear, well-organized response');
      changes.push('Added format guidance');
    }

    if (!hasToneConstraint) {
      additions.push('- Use a professional and clear tone');
      changes.push('Added tone constraint');
    }

    if (additions.length === 0) {
      return { optimizedPrompt: input, changes: [], confidence: 0.1, strategyId: constraintsStrategy.id };
    }

    // Find where to insert: after existing content, before any existing "Constraints" section
    let result: string;
    if (/## Constraints/i.test(input)) {
      result = input.replace(/(## Constraints\n)/i, `$1${additions.join('\n')}\n`);
    } else {
      const label = input.includes('\n##') ? '\n## Constraints' : '\n\nConstraints:';
      result = `${input.trimEnd()}${label}\n${additions.join('\n')}`;
    }

    return {
      optimizedPrompt: result,
      changes,
      confidence: 0.8,
      strategyId: constraintsStrategy.id,
    };
  },
};
