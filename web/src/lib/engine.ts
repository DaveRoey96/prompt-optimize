// Client-side prompt optimization engine (mirrors server logic)
// Runs entirely in the browser for the demo / no-API-key mode

export interface PromptScore {
  overall: number;
  clarity: number;
  specificity: number;
  structure: number;
  context: number;
  constraints: number;
}

export interface Finding {
  dimension: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  suggestion: string;
}

export interface StrategyInfo {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface StepResult {
  strategyId: string;
  changes: string[];
  confidence: number;
}

export interface OptimizeResult {
  original: string;
  optimized: string;
  steps: StepResult[];
  improvementScore: number;
  suggestions: string[];
  beforeScore: PromptScore;
  afterScore: PromptScore;
  findings: Finding[];
  taskType: string;
}

// -- Scorer (mirrors server-side logic) --

function clamp(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function scoreClarity(p: string): number {
  let s = 0.4;
  if (p.length >= 20) s += 0.1;
  if (p.length >= 50) s += 0.1;
  if (/^(you are|you're|act as|imagine|please|write|create|generate|analyze|explain|describe|list|compare|summarize|translate|convert|help)/i.test(p)) s += 0.15;
  if (p.length > 2000) s -= 0.1;
  if (p.length > 5000) s -= 0.1;
  return clamp(s);
}

function scoreSpecificity(p: string): number {
  let s = 0.3;
  if (/\d+/.test(p)) s += 0.1;
  if (/(format|output|result|return|respond)/i.test(p)) s += 0.1;
  if (/(must|should|need|require|ensure|make sure|avoid|don't|never|always)/i.test(p)) s += 0.15;
  if (/(audience|reader|user|developer|student|expert|beginner|professional)/i.test(p)) s += 0.1;
  if (/(sentence|paragraph|word|character|line|bullet|number|list|json|markdown|table|code block)/i.test(p)) s += 0.1;
  if (/(something|stuff|thing|whatever|etc\b|and so on)/i.test(p)) s -= 0.1;
  return clamp(s);
}

function scoreStructure(p: string): number {
  let s = 0.3;
  if (/^#{1,3}\s/m.test(p)) s += 0.15;
  if (/^\s*[-*•]\s/m.test(p)) s += 0.1;
  if (/^\s*\d+[.)]\s/m.test(p)) s += 0.1;
  if (/(context|background|instructions?|requirements?|constraints?|goal|objective|task)\s*:/i.test(p)) s += 0.15;
  if (/\n\s*\n/.test(p)) s += 0.05;
  if (!p.includes('\n')) s -= 0.05;
  return clamp(s);
}

function scoreContext(p: string): number {
  let s = 0.2;
  if (/(context|background|situation|scenario|given that|suppose|imagine that)/i.test(p)) s += 0.15;
  if (/(you are|you're a|act as|role|persona|as a|expert|specialist|assistant)/i.test(p)) s += 0.15;
  if (/(example|for instance|e\.g\.|such as|like:|sample)/i.test(p)) s += 0.15;
  if (/(domain|field|area|industry|topic|subject)/i.test(p)) s += 0.1;
  if (/(reference|based on|according to|following|use this|here is|below is)/i.test(p)) s += 0.1;
  return clamp(s);
}

function scoreConstraints(p: string): number {
  let s = 0.2;
  if (/(must not|should not|don't|never|avoid|exclude|without)/i.test(p)) s += 0.15;
  if (/(only|exclusively|specifically|just|no other)/i.test(p)) s += 0.1;
  if (/(in (the|this|following) format|formatted as|output (as|in)|return (a|an|the))/i.test(p)) s += 0.15;
  if (/(tone|style|voice|formal|casual|professional|friendly|academic|simple|technical)/i.test(p)) s += 0.1;
  if (/(no more than|at least|between \d+|maximum|minimum|limit)/i.test(p)) s += 0.1;
  return clamp(s);
}

export function scorePrompt(prompt: string): PromptScore {
  const clarity = scoreClarity(prompt);
  const specificity = scoreSpecificity(prompt);
  const structure = scoreStructure(prompt);
  const context = scoreContext(prompt);
  const constraints = scoreConstraints(prompt);
  const overall = (clarity + specificity + structure + context + constraints) / 5;
  return { overall, clarity, specificity, structure, context, constraints };
}

// -- Analyzer --

export function analyzePrompt(prompt: string): Finding[] {
  const findings: Finding[] = [];
  const score = scorePrompt(prompt);

  if (prompt.trim().length < 10) {
    findings.push({ dimension: 'clarity', severity: 'critical', message: 'Prompt is too short to be effective', suggestion: 'Add more detail about what you want the LLM to do' });
  } else if (prompt.trim().length < 30) {
    findings.push({ dimension: 'clarity', severity: 'warning', message: 'Prompt is quite short', suggestion: 'Consider adding context, constraints, or examples' });
  }

  if (score.clarity < 0.5) findings.push({ dimension: 'clarity', severity: 'warning', message: 'Prompt may be ambiguous', suggestion: 'Use direct, imperative language. Start with a clear action verb.' });
  if (score.specificity < 0.4) findings.push({ dimension: 'specificity', severity: 'warning', message: 'Prompt lacks specific requirements', suggestion: 'Add concrete details: output format, length, audience, do/don\'t rules' });
  if (score.structure < 0.4) findings.push({ dimension: 'structure', severity: 'info', message: 'Prompt could benefit from better organization', suggestion: 'Use headers, bullet points, or labeled sections like "Context:", "Instructions:"' });
  if (score.context < 0.35) findings.push({ dimension: 'context', severity: 'info', message: 'Prompt provides little context', suggestion: 'Add background information, define a role, or provide an example' });
  if (score.constraints < 0.3) findings.push({ dimension: 'constraints', severity: 'info', message: 'No explicit constraints found', suggestion: 'Specify what the output should NOT include, format requirements, or tone' });

  return findings;
}

export function detectTaskType(prompt: string): string {
  const l = prompt.toLowerCase();
  if (/classif|categoriz|label|tag|is this|which (type|kind|category)/i.test(l)) return 'classification';
  if (/extract|pull out|find (the|all)|identify (the|all)|parse/i.test(l)) return 'extraction';
  if (/summar|tl;dr|brief|condense|key points|main (idea|point)/i.test(l)) return 'summarization';
  if (/translat|convert .* to (english|chinese|spanish|french|japanese|korean)/i.test(l)) return 'translation';
  if (/(write|create|generate|implement|build|code|function|class|script|program|debug|fix).*?(function|class|code|program|script|api|sql|regex|html|css|javascript|python|typescript)/i.test(l)) return 'code';
  if (/reason|analyz|evaluat|compar|contrast|pros.?cons|argue|debate|why|how (does|do|can|might)/i.test(l)) return 'reasoning';
  if (/story|poem|creative|fiction|imagine|once upon|narrative|write a/i.test(l)) return 'creative';
  if (/chat|convers|respond|reply|answer|help me/i.test(l)) return 'chat';
  if (/generat|write|create|compose|draft|produce/i.test(l)) return 'generation';
  return 'generic';
}

// -- Strategies (browser-side) --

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

export const ALL_STRATEGIES: StrategyInfo[] = [
  { id: 'structure-restructure', name: 'Structure: Section Organization', description: 'Reorganize into labeled sections', category: 'structure' },
  { id: 'clarity-directive', name: 'Clarity: Direct Instructions', description: 'Remove hedging, use imperative language', category: 'clarity' },
  { id: 'role-persona', name: 'Role: Expert Persona', description: 'Add expert role/persona', category: 'role' },
  { id: 'constraint-guardrails', name: 'Constraints: Guardrails', description: 'Add do/don\'t constraints', category: 'constraint' },
  { id: 'chain-cot', name: 'Chain: Step-by-Step', description: 'Add chain-of-thought directive', category: 'chain' },
  { id: 'format-output', name: 'Format: Output Spec', description: 'Add output format specification', category: 'format' },
  { id: 'example-fewshot', name: 'Example: Few-Shot', description: 'Add few-shot example template', category: 'example' },
  { id: 'meta-reflection', name: 'Meta: Self-Reflection', description: 'Add quality check directive', category: 'meta' },
];

interface StratResult { prompt: string; changes: string[]; confidence: number; applied: boolean }

function applyRole(prompt: string, taskType: string): StratResult {
  if (/(you are|you're a|act as|as a|your role|persona|expert|specialist|professional)/i.test(prompt))
    return { prompt, changes: [], confidence: 0.15, applied: false };
  const role = ROLE_TEMPLATES[taskType] ?? ROLE_TEMPLATES.generic;
  return { prompt: `${role}\n\n${prompt}`, changes: [`Added expert persona for "${taskType}" tasks`], confidence: 0.85, applied: true };
}

function applyClarity(prompt: string): StratResult {
  const changes: string[] = [];
  let r = prompt;
  const reps: [RegExp, string][] = [
    [/can you (please )?/gi, ''], [/could you (please )?/gi, ''], [/i want you to /gi, ''],
    [/i need you to /gi, ''], [/please /gi, ''], [/kindly /gi, ''],
    [/if possible,?\s*/gi, ''], [/i would like you to /gi, ''], [/maybe you could /gi, ''],
  ];
  for (const [p, rep] of reps) {
    if (p.test(r)) { r = r.replace(p, rep); changes.push(`Removed hedging: "${p.source}"`); }
  }
  if (/the (output|result|response|answer) should be/i.test(r)) {
    r = r.replace(/the (output|result|response|answer) should be/gi, 'Provide the $1 as');
    changes.push('Converted passive to active imperative');
  }
  return { prompt: r, changes, confidence: changes.length > 0 ? 0.8 : 0.2, applied: changes.length > 0 };
}

function applyStructure(prompt: string): StratResult {
  if (/^(#{1,3}\s|(context|background|instructions?|requirements?|constraints?|output|format|goal|task)\s*:)/im.test(prompt))
    return { prompt, changes: [], confidence: 0.2, applied: false };

  const lines = prompt.split('\n').filter(l => l.trim());
  const contextL: string[] = [], instrL: string[] = [], constL: string[] = [], fmtL: string[] = [], other: string[] = [];

  for (const line of lines) {
    const t = line.trim();
    if (/^(you are|you're a|act as|as a|imagine|given|suppose|context|background|scenario)/i.test(t)) contextL.push(t);
    else if (/^(must|should|don't|never|avoid|ensure|make sure|no |not )/i.test(t)) constL.push(t);
    else if (/^(format|output|return|respond|result|use |in (json|markdown|table|list|code))/i.test(t)) fmtL.push(t);
    else if (/^(write|create|generate|analyze|explain|describe|list|compare|summarize|translate|convert|help|please)/i.test(t)) instrL.push(t);
    else other.push(t);
  }

  if (instrL.length === 0 && contextL.length === 0)
    return { prompt, changes: [], confidence: 0.3, applied: false };

  const sections: string[] = [];
  const changes: string[] = [];
  if (contextL.length > 0 || other.length > 0) { sections.push('## Context\n' + [...contextL, ...other].join('\n')); changes.push('Organized context into labeled section'); }
  if (instrL.length > 0) { sections.push('## Instructions\n' + instrL.join('\n')); changes.push('Isolated main instructions'); }
  if (constL.length > 0) { sections.push('## Constraints\n' + constL.map(c => '- ' + c).join('\n')); changes.push('Extracted constraints'); }
  if (fmtL.length > 0) { sections.push('## Output Format\n' + fmtL.join('\n')); changes.push('Separated format requirements'); }

  return { prompt: sections.join('\n\n'), changes, confidence: sections.length >= 2 ? 0.85 : 0.5, applied: sections.length > 0 };
}

function applyConstraints(prompt: string): StratResult {
  const changes: string[] = [];
  const additions: string[] = [];
  if (!/(must not|should not|don't|never|avoid|exclude|without|do not|no )/i.test(prompt)) { additions.push('- Do not include information not supported by the provided context'); additions.push('- Do not speculate or fabricate data'); changes.push('Added negative constraints'); }
  if (!/(format|output|return|respond|json|markdown|table|list|bullet)/i.test(prompt)) { additions.push('- Provide a clear, well-organized response'); changes.push('Added format guidance'); }
  if (!/(tone|style|voice|formal|casual|professional|friendly|academic)/i.test(prompt)) { additions.push('- Use a professional and clear tone'); changes.push('Added tone constraint'); }
  if (additions.length === 0) return { prompt, changes: [], confidence: 0.1, applied: false };

  let result: string;
  if (/## Constraints/i.test(prompt)) {
    result = prompt.replace(/(## Constraints\n)/i, `$1${additions.join('\n')}\n`);
  } else {
    const label = prompt.includes('\n##') ? '\n## Constraints' : '\n\nConstraints:';
    result = `${prompt.trimEnd()}${label}\n${additions.join('\n')}`;
  }
  return { prompt: result, changes, confidence: 0.8, applied: true };
}

function applyCoT(prompt: string, taskType: string): StratResult {
  const reasoning = new Set(['reasoning', 'classification', 'extraction', 'code', 'generic']);
  if (!reasoning.has(taskType)) return { prompt, changes: [], confidence: 0.15, applied: false };
  if (/(step[- ]by[- ]step|think through|chain.of.thought|let's think|first.*then.*finally|show your (work|reasoning))/i.test(prompt))
    return { prompt, changes: [], confidence: 0.1, applied: false };
  return { prompt: `${prompt.trimEnd()}\n\nThink through this step-by-step. Show your reasoning before giving the final answer.`, changes: ['Added chain-of-thought directive'], confidence: 0.85, applied: true };
}

function applyFormat(prompt: string, taskType: string): StratResult {
  if (/(output (format|as|in)|return (a|an|the|in)|format (as|the|your)|respond (in|with|using)|use (json|markdown|table|list|bullet|numbered))/i.test(prompt))
    return { prompt, changes: [], confidence: 0.1, applied: false };

  const hints: Record<string, string> = {
    classification: 'Output Format:\nProvide the classification label followed by a brief confidence explanation.',
    extraction: 'Output Format:\nList each extracted item clearly with its source.',
    summarization: 'Output Format:\nProvide a concise summary in 3-5 sentences, followed by key takeaways as bullet points.',
    code: 'Output Format:\nProvide the complete code in a code block with appropriate language tag.',
    reasoning: 'Output Format:\n1. Analysis of key factors\n2. Reasoning steps\n3. Conclusion',
    generic: 'Output Format:\nProvide a clear, well-organized response. Use headers and bullet points where appropriate.',
  };
  const hint = hints[taskType] ?? hints.generic;
  return { prompt: `${prompt.trimEnd()}\n\n${hint}`, changes: [`Added output format for "${taskType}"`], confidence: 0.75, applied: true };
}

function applyExample(prompt: string, taskType: string): StratResult {
  if (/(example|for instance|e\.g\.|such as|sample|here('?s| is) (an? |the ))/i.test(prompt))
    return { prompt, changes: [], confidence: 0.15, applied: false };

  const templates: Record<string, string> = {
    classification: 'Example:\nInput: "The battery life is amazing but the screen could be brighter"\nOutput: Mixed (Positive: battery life, Negative: screen brightness)',
    extraction: 'Example:\nInput: "John Smith, born 1985, works at Acme Corp"\nOutput:\n- Name: John Smith\n- Birth Year: 1985\n- Company: Acme Corp',
    code: 'Example:\nInput: "Write a function that reverses a string"\nOutput:\n```python\ndef reverse_string(s: str) -> str:\n    return s[::-1]\n```',
    generic: 'Example:\nInput: [typical input for this task]\nOutput: [expected output]',
  };
  const tmpl = templates[taskType] ?? templates.generic;
  return { prompt: `${prompt.trimEnd()}\n\n${tmpl}`, changes: [`Added ${taskType} few-shot example`], confidence: 0.7, applied: true };
}

function applyMeta(prompt: string): StratResult {
  if (/(self.check|review your|double.check|verify|validate your|reflect|quality check)/i.test(prompt))
    return { prompt, changes: [], confidence: 0.15, applied: false };
  const block = `Before finalizing your response:\n- Review your answer for accuracy and completeness\n- Ensure all constraints and requirements are met\n- If you are uncertain about any part, explicitly note it`;
  return { prompt: `${prompt.trimEnd()}\n\n${block}`, changes: ['Added self-reflection directive'], confidence: 0.75, applied: true };
}

// -- Full optimization pipeline --

export async function optimizePrompt(
  rawPrompt: string,
  enabledStrategies?: Set<string>,
): Promise<OptimizeResult> {
  const prompt = rawPrompt.trim();
  const beforeScore = scorePrompt(prompt);
  const findings = analyzePrompt(prompt);
  const taskType = detectTaskType(prompt);

  const allEnabled = !enabledStrategies || enabledStrategies.size === ALL_STRATEGIES.length;
  let current = prompt;
  const steps: StepResult[] = [];

  // Apply strategies in priority order
  const strategyFns: [string, (p: string) => StratResult][] = [
    ['role-persona', p => applyRole(p, taskType)],
    ['clarity-directive', p => applyClarity(p)],
    ['structure-restructure', p => applyStructure(p)],
    ['constraint-guardrails', p => applyConstraints(p)],
    ['format-output', p => applyFormat(p, taskType)],
    ['chain-cot', p => applyCoT(p, taskType)],
    ['example-fewshot', p => applyExample(p, taskType)],
    ['meta-reflection', p => applyMeta(p)],
  ];

  for (const [id, fn] of strategyFns) {
    if (!allEnabled && enabledStrategies && !enabledStrategies.has(id)) continue;
    const result = fn(current);
    if (result.applied && result.confidence >= 0.4) {
      current = result.prompt;
      steps.push({ strategyId: id, changes: result.changes, confidence: result.confidence });
    }
  }

  const afterScore = scorePrompt(current);
  const improvementScore = afterScore.overall - beforeScore.overall;

  const suggestions: string[] = [];
  for (const f of findings) {
    if (f.severity === 'critical' || f.severity === 'warning') suggestions.push(f.suggestion);
  }
  if (afterScore.specificity < 0.6) suggestions.push('Consider adding more specific output requirements');
  if (afterScore.context < 0.5) suggestions.push('Providing a concrete example can significantly improve output quality');

  return {
    original: prompt,
    optimized: current,
    steps,
    improvementScore,
    suggestions: [...new Set(suggestions)],
    beforeScore,
    afterScore,
    findings,
    taskType,
  };
}
