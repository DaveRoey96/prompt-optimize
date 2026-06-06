import type { PromptScore } from '../types/index.js';

/**
 * Score a prompt on multiple quality dimensions.
 * Uses heuristic analysis (no LLM required).
 */
export function scorePrompt(prompt: string): PromptScore {
  const clarity = scoreClarity(prompt);
  const specificity = scoreSpecificity(prompt);
  const structure = scoreStructure(prompt);
  const context = scoreContext(prompt);
  const constraints = scoreConstraints(prompt);
  const overall = (clarity + specificity + structure + context + constraints) / 5;

  return { overall, clarity, specificity, structure, context, constraints };
}

function scoreClarity(prompt: string): number {
  let score = 0.4;
  const trimmed = prompt.trim();

  // Has reasonable length
  if (trimmed.length >= 20) score += 0.1;
  if (trimmed.length >= 50) score += 0.1;

  // Uses imperative / direct language
  if (/^(you are|you're|act as|imagine|please|write|create|generate|analyze|explain|describe|list|compare|summarize|translate|convert|help)/i.test(trimmed)) {
    score += 0.15;
  }

  // Not too long (overly verbose prompts can be unclear)
  if (trimmed.length > 2000) score -= 0.1;
  if (trimmed.length > 5000) score -= 0.1;

  // Sentences are not too long
  const avgSentenceLen = trimmed.split(/[.!?]+/).filter(Boolean).reduce((sum, s) => sum + s.trim().length, 0) / Math.max(trimmed.split(/[.!?]+/).filter(Boolean).length, 1);
  if (avgSentenceLen < 150) score += 0.05;
  if (avgSentenceLen > 300) score -= 0.1;

  return clamp(score);
}

function scoreSpecificity(prompt: string): number {
  let score = 0.3;

  // Contains specific numbers, formats, or constraints
  if (/\d+/.test(prompt)) score += 0.1;
  if (/(format|output|result|return|respond)/i.test(prompt)) score += 0.1;
  if (/(must|should|need|require|ensure|make sure|avoid|don't|never|always)/i.test(prompt)) score += 0.15;

  // Mentions specific audience or domain
  if (/(audience|reader|user|developer|student|expert|beginner|professional)/i.test(prompt)) score += 0.1;

  // Specifies output length or format
  if (/(sentence|paragraph|word|character|line|bullet|number|list|json|markdown|table|code block)/i.test(prompt)) score += 0.1;

  // Vague language penalty
  if (/(something|stuff|thing|whatever|etc\b|and so on)/i.test(prompt)) score -= 0.1;

  return clamp(score);
}

function scoreStructure(prompt: string): number {
  let score = 0.3;

  // Has sections / headers
  if (/^#{1,3}\s/m.test(prompt)) score += 0.15;

  // Uses numbered or bulleted lists
  if (/^\s*[-*•]\s/m.test(prompt)) score += 0.1;
  if (/^\s*\d+[.)]\s/m.test(prompt)) score += 0.1;

  // Separates instructions from context (e.g., using "Context:", "Instructions:")
  if (/(context|background|instructions?|requirements?|constraints?|goal|objective|task)\s*:/i.test(prompt)) score += 0.15;

  // Has clear paragraph breaks
  if (/\n\s*\n/.test(prompt)) score += 0.05;

  // Single line = no structure
  if (!prompt.includes('\n')) score -= 0.05;

  return clamp(score);
}

function scoreContext(prompt: string): number {
  let score = 0.2;

  // Provides background context
  if (/(context|background|situation|scenario|given that|suppose|imagine that)/i.test(prompt)) score += 0.15;

  // Defines role or persona
  if (/(you are|you're a|act as|role|persona|as a|expert|specialist|assistant)/i.test(prompt)) score += 0.15;

  // Provides examples
  if (/(example|for instance|e\.g\.|such as|like:|sample)/i.test(prompt)) score += 0.15;

  // Specifies domain
  if (/(domain|field|area|industry|topic|subject)/i.test(prompt)) score += 0.1;

  // Includes reference material
  if (/(reference|based on|according to|following|use this|here is|below is)/i.test(prompt)) score += 0.1;

  return clamp(score);
}

function scoreConstraints(prompt: string): number {
  let score = 0.2;

  // Explicit constraints
  if (/(must not|should not|don't|never|avoid|exclude|without)/i.test(prompt)) score += 0.15;
  if (/(only|exclusively|specifically|just|no other)/i.test(prompt)) score += 0.1;

  // Format constraints
  if (/(in (the|this|following) format|formatted as|output (as|in)|return (a|an|the))/i.test(prompt)) score += 0.15;

  // Tone / style constraints
  if (/(tone|style|voice|formal|casual|professional|friendly|academic|simple|technical)/i.test(prompt)) score += 0.1;

  // Length constraints
  if (/(no more than|at least|between \d+|maximum|minimum|limit)/i.test(prompt)) score += 0.1;

  return clamp(score);
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value));
}
