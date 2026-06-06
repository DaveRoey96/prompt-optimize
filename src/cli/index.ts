#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { PromptOptimizer } from '../core/index.js';
import { allStrategies } from '../strategies/index.js';
import { detectTaskType } from '../core/analyzer.js';
import { scorePrompt } from '../core/scorer.js';
import type { OptimizerConfig } from '../types/index.js';

const program = new Command();

program
  .name('prompt-optimize')
  .description('Optimize your LLM prompts using proven strategies')
  .version('0.1.0');

// Main optimize command
program
  .command('optimize <prompt>')
  .description('Optimize a prompt')
  .option('-s, --strategies <ids>', 'Comma-separated strategy IDs (default: all)')
  .option('-n, --max-strategies <n>', 'Max strategies to apply', '5')
  .option('-c, --min-confidence <n>', 'Min confidence threshold (0-1)', '0.4')
  .option('-p, --provider <provider>', 'Target LLM provider (openai|anthropic|google|generic)')
  .option('--json', 'Output as JSON')
  .action(async (prompt: string, opts: any) => {
    const config: OptimizerConfig = {
      strategies: opts.strategies ? opts.strategies.split(',') : 'all',
      maxStrategies: parseInt(opts.maxStrategies, 10),
      minConfidence: parseFloat(opts.minConfidence),
    };

    const optimizer = new PromptOptimizer(config, allStrategies);
    const spinner = ora('Optimizing prompt...').start();

    try {
      const result = await optimizer.optimize(prompt, {
        provider: opts.provider,
      });
      spinner.stop();

      if (opts.json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }

      console.log();
      console.log(chalk.bold.cyan('Original Prompt:'));
      console.log(chalk.gray('─'.repeat(50)));
      console.log(result.original);
      console.log();
      console.log(chalk.bold.green('Optimized Prompt:'));
      console.log(chalk.gray('─'.repeat(50)));
      console.log(result.optimized);
      console.log();

      if (result.steps.length > 0) {
        console.log(chalk.bold.yellow('Strategies Applied:'));
        for (const step of result.steps) {
          console.log(chalk.white(`  ${chalk.bold('➤')} ${step.strategyId} (${(step.confidence * 100).toFixed(0)}% confidence)`));
          for (const change of step.changes) {
            console.log(chalk.gray(`    - ${change}`));
          }
        }
        console.log();
      }

      const scoreDelta = result.improvementScore;
      const arrow = scoreDelta > 0 ? chalk.green('↑') : scoreDelta < 0 ? chalk.red('↓') : chalk.gray('→');
      console.log(chalk.bold('Improvement Score:'), `${arrow} ${(scoreDelta * 100).toFixed(1)}%`);

      if (result.suggestions.length > 0) {
        console.log();
        console.log(chalk.bold.blue('Additional Suggestions:'));
        for (const s of result.suggestions) {
          console.log(chalk.blue(`  💡 ${s}`));
        }
      }
    } catch (err: any) {
      spinner.fail('Optimization failed');
      console.error(chalk.red(err.message));
      process.exit(1);
    }
  });

// Analyze command
program
  .command('analyze <prompt>')
  .description('Analyze a prompt without optimizing it')
  .option('--json', 'Output as JSON')
  .action(async (prompt: string, opts: any) => {
    const optimizer = new PromptOptimizer({}, allStrategies);
    const score = optimizer.score(prompt);
    const findings = optimizer.analyze(prompt);
    const taskType = detectTaskType(prompt);

    if (opts.json) {
      console.log(JSON.stringify({ score, findings, taskType }, null, 2));
      return;
    }

    console.log();
    console.log(chalk.bold.cyan('Prompt Score:'));
    console.log(chalk.gray('─'.repeat(30)));
    const dims: [string, number][] = [
      ['Overall', score.overall],
      ['Clarity', score.clarity],
      ['Specificity', score.specificity],
      ['Structure', score.structure],
      ['Context', score.context],
      ['Constraints', score.constraints],
    ];
    for (const [name, val] of dims) {
      const bar = '█'.repeat(Math.round(val * 20));
      const color = val >= 0.6 ? chalk.green : val >= 0.4 ? chalk.yellow : chalk.red;
      console.log(`  ${name.padEnd(12)} ${color(bar)} ${(val * 100).toFixed(0)}%`);
    }
    console.log();
    console.log(chalk.bold.cyan('Detected Task Type:'), chalk.white(taskType));

    if (findings.length > 0) {
      console.log();
      console.log(chalk.bold.yellow('Findings:'));
      for (const f of findings) {
        const icon = f.severity === 'critical' ? '🔴' : f.severity === 'warning' ? '🟡' : '🔵';
        console.log(`  ${icon} [${f.dimension}] ${f.message}`);
        console.log(chalk.gray(`     → ${f.suggestion}`));
      }
    }
  });

// List strategies command
program
  .command('strategies')
  .description('List all available optimization strategies')
  .action(() => {
    console.log();
    console.log(chalk.bold.cyan('Available Strategies:'));
    console.log(chalk.gray('─'.repeat(50)));
    for (const s of allStrategies) {
      console.log(`  ${chalk.bold.white(s.id)}`);
      console.log(`    ${chalk.gray(s.description)}`);
      console.log(`    Category: ${chalk.blue(s.category)}`);
      console.log();
    }
  });

// Score command
program
  .command('score <prompt>')
  .description('Score a prompt on multiple quality dimensions')
  .action((prompt: string) => {
    const score = scorePrompt(prompt);
    console.log(JSON.stringify(score, null, 2));
  });

program.parse();
