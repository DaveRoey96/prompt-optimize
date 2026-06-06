import type { Strategy, StrategyResult, OptimizationContext } from '../types/index.js';

/**
 * Improve clarity by making the instruction more direct and removing ambiguity.
 */
export const clarityStrategy: Strategy = {
  id: 'clarity-directive',
  name: 'Clarity: Direct Instructions',
  description: 'Rewrites vague instructions into clear, imperative directives',
  category: 'clarity',

  async optimize(input: string, _ctx?: OptimizationContext): Promise<StrategyResult> {
    const changes: string[] = [];
    let result = input;

    // Replace hedging / vague openers
    const replacements: [RegExp, string][] = [
      [/can you (please )?/gi, ''],
      [/could you (please )?/gi, ''],
      [/i want you to /gi, ''],
      [/i need you to /gi, ''],
      [/please /gi, ''],
      [/kindly /gi, ''],
      [/if possible,?\s*/gi, ''],
      [/i would like you to /gi, ''],
      [/it would be great if you could /gi, ''],
      [/maybe you could /gi, ''],
    ];

    for (const [pattern, replacement] of replacements) {
      if (pattern.test(result)) {
        result = result.replace(pattern, replacement);
        changes.push(`Removed hedging language: "${pattern.source}"`);
      }
    }

    // Convert passive to active where common patterns exist
    if (/the (output|result|response|answer) should be/i.test(result)) {
      result = result.replace(/the (output|result|response|answer) should be/gi, 'Provide the $1 as');
      changes.push('Converted passive instruction to active imperative');
    }

    // Add a clear action verb if the prompt doesn't start with one
    const trimmed = result.trim();
    const actionVerbs = /^(write|create|generate|analyze|explain|describe|list|compare|summarize|translate|convert|help|act|imagine|you are|given|context|background|\#|step|task|goal|instruction)/i;
    if (!actionVerbs.test(trimmed) && trimmed.length > 0) {
      // Try to prepend an appropriate verb
      result = `Do the following:\n${result}`;
      changes.push('Added clear action directive at the beginning');
    }

    // Clean up extra whitespace
    result = result.replace(/\n{3,}/g, '\n\n').trim();

    return {
      optimizedPrompt: result,
      changes,
      confidence: changes.length > 0 ? 0.8 : 0.2,
      strategyId: clarityStrategy.id,
    };
  },
};
