import type { Strategy, StrategyResult, OptimizationContext } from '../types/index.js';

/**
 * Add output format specification when missing.
 */
export const formatStrategy: Strategy = {
  id: 'format-output',
  name: 'Format: Output Specification',
  description: 'Adds clear output format expectations when not specified',
  category: 'format',

  async optimize(input: string, ctx?: OptimizationContext): Promise<StrategyResult> {
    // Skip if format is already specified
    if (/(output (format|as|in)|return (a|an|the|in)|format (as|the|your)|respond (in|with|using)|use (json|markdown|table|list|bullet|numbered)|in (the |following )?format)/i.test(input)) {
      return { optimizedPrompt: input, changes: [], confidence: 0.1, strategyId: formatStrategy.id };
    }

    const taskType = ctx?.taskType ?? 'generic';
    const formatHints: Record<string, string> = {
      classification: 'Output Format:\nProvide the classification label followed by a brief confidence explanation.',
      extraction: 'Output Format:\nList each extracted item clearly. Use the following structure:\n- Item: [extracted value]\n  Source: [where in the text it was found]',
      summarization: 'Output Format:\nProvide a concise summary in 3-5 sentences, followed by key takeaways as bullet points.',
      code: 'Output Format:\nProvide the complete code in a code block with the appropriate language tag. Include brief comments explaining key logic.',
      reasoning: 'Output Format:\n1. Analysis of the key factors\n2. Reasoning steps\n3. Conclusion',
      creative: 'Output Format:\nWrite the creative piece, followed by a brief note on the stylistic choices made.',
      generic: 'Output Format:\nProvide a clear, well-organized response. Use headers and bullet points where appropriate.',
    };

    const hint = formatHints[taskType] ?? formatHints.generic;
    const result = `${input.trimEnd()}\n\n${hint}`;

    return {
      optimizedPrompt: result,
      changes: [`Added output format specification for "${taskType}" tasks`],
      confidence: 0.75,
      strategyId: formatStrategy.id,
    };
  },
};
