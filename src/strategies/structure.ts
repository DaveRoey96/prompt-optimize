import type { Strategy, StrategyResult, OptimizationContext } from '../types/index.js';

/**
 * Restructure a flat prompt into well-organized sections.
 */
export const structureStrategy: Strategy = {
  id: 'structure-restructure',
  name: 'Structure: Section Organization',
  description: 'Reorganize the prompt into labeled sections (Context, Instructions, Constraints, Output Format)',
  category: 'structure',

  async optimize(input: string, _ctx?: OptimizationContext): Promise<StrategyResult> {
    const changes: string[] = [];
    let result = input;

    // If already well-structured, skip
    if (/^(#{1,3}\s|(context|background|instructions?|requirements?|constraints?|output|format|goal|task)\s*:)/im.test(result)) {
      return { optimizedPrompt: result, changes: [], confidence: 0.2, strategyId: structureStrategy.id };
    }

    // Try to split into sentences/paragraphs and categorize
    const lines = result.split('\n').filter(l => l.trim());
    const contextLines: string[] = [];
    const instructionLines: string[] = [];
    const constraintLines: string[] = [];
    const formatLines: string[] = [];
    const otherLines: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (/^(you are|you're a|act as|as a|imagine|given|suppose|context|background|scenario)/i.test(trimmed)) {
        contextLines.push(trimmed);
      } else if (/^(must|should|don't|never|avoid|ensure|make sure|no |not )/i.test(trimmed)) {
        constraintLines.push(trimmed);
      } else if (/^(format|output|return|respond|result|use |in (json|markdown|table|list|code))/i.test(trimmed)) {
        formatLines.push(trimmed);
      } else if (/^(write|create|generate|analyze|explain|describe|list|compare|summarize|translate|convert|help|please)/i.test(trimmed)) {
        instructionLines.push(trimmed);
      } else {
        otherLines.push(trimmed);
      }
    }

    // If we couldn't meaningfully categorize, keep the original and just add structure markers
    if (instructionLines.length === 0 && contextLines.length === 0) {
      return { optimizedPrompt: result, changes: [], confidence: 0.3, strategyId: structureStrategy.id };
    }

    const sections: string[] = [];

    if (contextLines.length > 0 || otherLines.length > 0) {
      sections.push('## Context\n' + [...contextLines, ...otherLines].join('\n'));
      changes.push('Organized context/background into a labeled section');
    }

    if (instructionLines.length > 0) {
      sections.push('## Instructions\n' + instructionLines.join('\n'));
      changes.push('Isolated main instructions into a dedicated section');
    }

    if (constraintLines.length > 0) {
      sections.push('## Constraints\n' + constraintLines.map(c => '- ' + c).join('\n'));
      changes.push('Extracted constraints into a bullet list');
    }

    if (formatLines.length > 0) {
      sections.push('## Output Format\n' + formatLines.join('\n'));
      changes.push('Separated output format requirements');
    }

    if (sections.length > 0) {
      result = sections.join('\n\n');
    }

    return {
      optimizedPrompt: result,
      changes,
      confidence: sections.length >= 2 ? 0.85 : 0.5,
      strategyId: structureStrategy.id,
    };
  },
};
