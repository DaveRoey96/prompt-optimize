import type { Strategy, StrategyResult, OptimizationContext } from '../types/index.js';

const ROLE_TEMPLATES: Record<string, string> = {
  generation: 'You are an expert content creator with deep knowledge of the subject matter.',
  classification: 'You are a precise classification system that categorizes items accurately and consistently.',
  extraction: 'You are a data extraction specialist who identifies and pulls out specific information with high accuracy.',
  summarization: 'You are a skilled editor who distills complex information into clear, concise summaries.',
  translation: 'You are a professional translator with native-level fluency in both source and target languages.',
  code: 'You are a senior software engineer who writes clean, well-documented, production-ready code.',
  reasoning: 'You are an analytical thinker who carefully considers evidence and draws well-reasoned conclusions.',
  creative: 'You are a creative writer with a vivid imagination and mastery of narrative techniques.',
  chat: 'You are a helpful, friendly assistant who provides clear and accurate information.',
  generic: 'You are an expert assistant who provides thorough, accurate, and well-organized responses.',
};

/**
 * Add a role/persona to the prompt if one is missing.
 */
export const roleStrategy: Strategy = {
  id: 'role-persona',
  name: 'Role: Expert Persona',
  description: 'Adds a relevant expert role/persona to ground the LLM\'s behavior',
  category: 'role',

  async optimize(input: string, ctx?: OptimizationContext): Promise<StrategyResult> {
    // Skip if a role is already defined
    if (/(you are|you're a|act as|as a|your role|persona|expert|specialist|professional)/i.test(input)) {
      return { optimizedPrompt: input, changes: [], confidence: 0.15, strategyId: roleStrategy.id };
    }

    const taskType = ctx?.taskType ?? 'generic';
    const roleTemplate = ROLE_TEMPLATES[taskType] ?? ROLE_TEMPLATES.generic;

    const result = `${roleTemplate}\n\n${input}`;

    return {
      optimizedPrompt: result,
      changes: [`Added expert persona for "${taskType}" tasks`],
      confidence: 0.85,
      strategyId: roleStrategy.id,
    };
  },
};
