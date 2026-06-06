// Core types for prompt-optimize

/** A single optimization strategy */
export interface Strategy {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: StrategyCategory;
  /** Apply this strategy to transform the input prompt */
  optimize(input: string, context?: OptimizationContext): Promise<StrategyResult>;
}

/** Strategy categories */
export type StrategyCategory =
  | 'structure'      // Restructuring prompt layout
  | 'clarity'        // Improving clarity and precision
  | 'context'        // Adding context and grounding
  | 'example'        // Adding examples / few-shot
  | 'constraint'     // Adding constraints and guardrails
  | 'chain'          // Chain-of-thought / reasoning
  | 'role'           // Role assignment / persona
  | 'format'         // Output format specification
  | 'meta';          // Meta-prompting / self-reflection

/** Context for an optimization run */
export interface OptimizationContext {
  /** Target LLM provider (for provider-specific tweaks) */
  provider?: 'openai' | 'anthropic' | 'google' | 'generic';
  /** Task type hint */
  taskType?: TaskType;
  /** Language of the prompt */
  language?: string;
  /** Additional user preferences */
  options?: Record<string, unknown>;
}

/** What kind of task the prompt targets */
export type TaskType =
  | 'generation'     // Text generation
  | 'classification' // Classification / categorization
  | 'extraction'     // Information extraction
  | 'summarization'  // Summarization
  | 'translation'    // Translation
  | 'code'           // Code generation
  | 'reasoning'      // Reasoning / analysis
  | 'creative'       // Creative writing
  | 'chat'           // Conversational / chatbot
  | 'generic';       // No specific type

/** Result from applying a single strategy */
export interface StrategyResult {
  /** The optimized prompt text */
  optimizedPrompt: string;
  /** What changes were made */
  changes: string[];
  /** Confidence score 0-1 */
  confidence: number;
  /** The strategy that produced this */
  strategyId: string;
}

/** Result from a full optimization pipeline */
export interface OptimizationResult {
  /** Original prompt */
  original: string;
  /** Final optimized prompt */
  optimized: string;
  /** Steps taken (in order) */
  steps: StrategyResult[];
  /** Overall improvement score (heuristic, 0-1) */
  improvementScore: number;
  /** Suggestions the user can manually apply */
  suggestions: string[];
  /** Timestamp */
  timestamp: Date;
}

/** Configuration for the optimizer */
export interface OptimizerConfig {
  /** Strategies to apply (by id), or 'all' */
  strategies?: string[] | 'all';
  /** Maximum number of strategies to apply */
  maxStrategies?: number;
  /** Minimum confidence threshold for a strategy to be applied */
  minConfidence?: number;
  /** Whether to use LLM-based optimization (requires API key) */
  useLLM?: boolean;
  /** LLM provider config */
  llm?: LLMConfig;
  /** Target language for the optimized prompt */
  targetLanguage?: string;
}

/** LLM configuration for AI-powered optimization */
export interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'google';
  apiKey: string;
  model?: string;
  baseURL?: string;
}

/** A prompt template */
export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  variables: TemplateVariable[];
  strategies: string[];
}

/** A template variable */
export interface TemplateVariable {
  name: string;
  description: string;
  required: boolean;
  default?: string;
}

/** Score breakdown for prompt quality */
export interface PromptScore {
  overall: number;
  clarity: number;
  specificity: number;
  structure: number;
  context: number;
  constraints: number;
}
