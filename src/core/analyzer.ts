import type { TaskType } from '../types/index.js';
import { scorePrompt } from './scorer.js';

/** Diagnostic finding about a prompt */
export interface Finding {
  dimension: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  suggestion: string;
}

/**
 * Analyze a prompt and return diagnostic findings.
 */
export function analyzePrompt(prompt: string): Finding[] {
  const findings: Finding[] = [];
  const score = scorePrompt(prompt);
  const trimmed = prompt.trim();

  // Length checks
  if (trimmed.length < 10) {
    findings.push({
      dimension: 'clarity',
      severity: 'critical',
      message: 'Prompt is too short to be effective',
      suggestion: 'Add more detail about what you want the LLM to do',
    });
  } else if (trimmed.length < 30) {
    findings.push({
      dimension: 'clarity',
      severity: 'warning',
      message: 'Prompt is quite short, may lack sufficient direction',
      suggestion: 'Consider adding context, constraints, or examples',
    });
  }

  // Clarity
  if (score.clarity < 0.5) {
    findings.push({
      dimension: 'clarity',
      severity: 'warning',
      message: 'Prompt may be ambiguous or hard to follow',
      suggestion: 'Use direct, imperative language. Start with a clear action verb.',
    });
  }

  // Specificity
  if (score.specificity < 0.4) {
    findings.push({
      dimension: 'specificity',
      severity: 'warning',
      message: 'Prompt lacks specific requirements or constraints',
      suggestion: 'Add concrete details: output format, length, audience, do/don\'t rules',
    });
  }

  // Structure
  if (score.structure < 0.4) {
    findings.push({
      dimension: 'structure',
      severity: 'info',
      message: 'Prompt could benefit from better organization',
      suggestion: 'Use headers (##), bullet points, or labeled sections like "Context:", "Instructions:"',
    });
  }

  // Context
  if (score.context < 0.35) {
    findings.push({
      dimension: 'context',
      severity: 'info',
      message: 'Prompt provides little context for the LLM',
      suggestion: 'Add background information, define a role, or provide an example',
    });
  }

  // Constraints
  if (score.constraints < 0.3) {
    findings.push({
      dimension: 'constraints',
      severity: 'info',
      message: 'No explicit constraints found',
      suggestion: 'Specify what the output should NOT include, format requirements, or tone',
    });
  }

  return findings;
}

/**
 * Detect the likely task type of a prompt.
 */
export function detectTaskType(prompt: string): TaskType {
  const lower = prompt.toLowerCase();

  if (/classif|categoriz|label|tag|is this|which (type|kind|category)/i.test(lower)) return 'classification';
  if (/extract|pull out|find (the|all)|identify (the|all)|parse/i.test(lower)) return 'extraction';
  if (/summar|tl;dr|brief|condense|key points|main (idea|point)/i.test(lower)) return 'summarization';
  if (/translat|convert .* to (english|chinese|spanish|french|japanese|korean)/i.test(lower)) return 'translation';
  if (/(write|create|generate|implement|build|code|function|class|script|program|debug|fix).*?(function|class|code|program|script|api|sql|regex|html|css|javascript|python|typescript)/i.test(lower)) return 'code';
  if (/reason|analyz|evaluat|compar|contrast|pros.?cons|argue|debate|why|how (does|do|can|might)/i.test(lower)) return 'reasoning';
  if (/story|poem|creative|fiction|imagine|once upon|narrative|write a/i.test(lower)) return 'creative';
  if (/chat|convers|respond|reply|answer|help me/i.test(lower)) return 'chat';
  if (/generat|write|create|compose|draft|produce/i.test(lower)) return 'generation';

  return 'generic';
}
