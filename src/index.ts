// Public API
export { PromptOptimizer, scorePrompt, analyzePrompt, detectTaskType } from './core/index.js';
export { allStrategies, structureStrategy, clarityStrategy, roleStrategy, constraintsStrategy, cotStrategy, formatStrategy, exampleStrategy, metaStrategy } from './strategies/index.js';
export type { Strategy, StrategyCategory, StrategyResult, OptimizationContext, OptimizationResult, OptimizerConfig, LLMConfig, PromptTemplate, TemplateVariable, PromptScore, TaskType } from './types/index.js';

import { PromptOptimizer } from './core/index.js';
import { allStrategies } from './strategies/index.js';

/**
 * Convenience function: optimize a prompt with default strategies.
 */
export async function optimize(prompt: string, options?: import('./types/index.js').OptimizerConfig): Promise<import('./types/index.js').OptimizationResult> {
  const optimizer = new PromptOptimizer(options, allStrategies);
  return optimizer.optimize(prompt);
}
