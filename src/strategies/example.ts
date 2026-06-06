import type { Strategy, StrategyResult, OptimizationContext } from '../types/index.js';

/**
 * Add a few-shot example placeholder when the prompt lacks examples.
 */
export const exampleStrategy: Strategy = {
  id: 'example-fewshot',
  name: 'Example: Few-Shot Guidance',
  description: 'Adds a few-shot example structure to improve output consistency',
  category: 'example',

  async optimize(input: string, ctx?: OptimizationContext): Promise<StrategyResult> {
    // Skip if already has examples
    if (/(example|for instance|e\.g\.|such as|sample|here('?s| is) (an? |the ))/i.test(input)) {
      return { optimizedPrompt: input, changes: [], confidence: 0.15, strategyId: exampleStrategy.id };
    }

    const taskType = ctx?.taskType ?? 'generic';

    const exampleTemplates: Record<string, string> = {
      classification: `Example:
Input: "The battery life is amazing but the screen could be brighter"
Output: Mixed (Positive: battery life, Negative: screen brightness)`,
      extraction: `Example:
Input: "John Smith, born 1985, works at Acme Corp as Senior Engineer"
Output:
- Name: John Smith
- Birth Year: 1985
- Company: Acme Corp
- Role: Senior Engineer`,
      summarization: `Example:
Input: [A 500-word article about renewable energy trends]
Output: Renewable energy adoption is accelerating globally, with solar and wind leading the charge. Key challenges remain in storage and grid integration, but policy support and falling costs are driving momentum.`,
      code: `Example:
Input: "Write a function that reverses a string"
Output:
\`\`\`python
def reverse_string(s: str) -> str:
    """Return the reversed version of the input string."""
    return s[::-1]
\`\`\``,
      generic: `Example:
Input: [typical input for this task]
Output: [expected output format and quality]`,
    };

    const template = exampleTemplates[taskType] ?? exampleTemplates.generic;
    const result = `${input.trimEnd()}\n\n${template}`;

    return {
      optimizedPrompt: result,
      changes: [`Added ${taskType} few-shot example template`],
      confidence: 0.7,
      strategyId: exampleStrategy.id,
    };
  },
};
