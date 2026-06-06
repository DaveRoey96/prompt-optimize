# Prompt Optimize ✨

An open-source prompt optimization toolkit that helps you craft better LLM prompts using proven strategies.

**[English](#features) | [中文](#功能介绍)**

## Features

- **8 Built-in Optimization Strategies** — Structure, Clarity, Role, Constraints, Chain-of-Thought, Format, Few-Shot, and Meta-Reflection
- **Prompt Scoring** — Heuristic-based quality scoring across 6 dimensions (Clarity, Specificity, Structure, Context, Constraints)
- **Diagnostic Analysis** — Identifies weaknesses and suggests improvements
- **Task Type Detection** — Automatically detects whether your prompt is for classification, extraction, code generation, etc.
- **CLI Tool** — Optimize prompts from the terminal
- **Web UI** — Interactive browser-based optimizer (coming soon)
- **Pluggable Architecture** — Write your own strategies with a simple interface
- **Zero Dependencies for Core** — No API key needed for rule-based optimization
- **TypeScript First** — Full type safety and great DX

## Quick Start

### Install

```bash
npm install prompt-optimize
```

### Library Usage

```typescript
import { optimize } from 'prompt-optimize';

const result = await optimize('write a blog post about AI');

console.log(result.optimized);
console.log(`Improvement: ${(result.improvementScore * 100).toFixed(1)}%`);
```

### Advanced Usage

```typescript
import { PromptOptimizer, allStrategies } from 'prompt-optimize';

const optimizer = new PromptOptimizer(
  {
    strategies: ['clarity-directive', 'role-persona', 'format-output'],
    maxStrategies: 3,
    minConfidence: 0.5,
  },
  allStrategies,
);

// Optimize with context
const result = await optimizer.optimize('help me with python code', {
  provider: 'openai',
  taskType: 'code',
});

// Just score a prompt
const score = optimizer.score('translate this text');
// => { overall: 0.45, clarity: 0.55, specificity: 0.3, ... }

// Analyze without optimizing
const findings = optimizer.analyze('translate this text');
// => [{ dimension: 'specificity', severity: 'warning', ... }]
```

### CLI

```bash
# Optimize a prompt
npx prompt-optimize optimize "write a blog post about AI"

# Analyze without optimizing
npx prompt-optimize analyze "write a blog post about AI"

# List all strategies
npx prompt-optimize strategies

# Score a prompt (JSON output)
npx prompt-optimize score "write a blog post about AI"

# With options
npx prompt-optimize optimize "help me code" --provider openai --max-strategies 3
```

## Optimization Strategies

| ID | Name | Category | Description |
|---|---|---|---|
| `structure-restructure` | Section Organization | Structure | Reorganizes flat prompts into labeled sections (Context, Instructions, Constraints, Output Format) |
| `clarity-directive` | Direct Instructions | Clarity | Removes hedging language ("can you please"), converts passive to active voice |
| `role-persona` | Expert Persona | Role | Adds a domain-appropriate expert role to ground the LLM's behavior |
| `constraint-guardrails` | Guardrails | Constraint | Adds explicit do/don't constraints and quality guardrails |
| `chain-cot` | Step-by-Step | Chain | Adds chain-of-thought instructions for better reasoning |
| `format-output` | Output Specification | Format | Adds output format expectations tailored to the task type |
| `example-fewshot` | Few-Shot | Example | Adds a few-shot example template to improve consistency |
| `meta-reflection` | Self-Reflection | Meta | Adds self-review and quality check instructions |

## Writing Custom Strategies

```typescript
import type { Strategy, StrategyResult, OptimizationContext } from 'prompt-optimize';

const myStrategy: Strategy = {
  id: 'my-custom-strategy',
  name: 'My Custom Strategy',
  description: 'Does something custom',
  category: 'clarity',

  async optimize(input: string, context?: OptimizationContext): Promise<StrategyResult> {
    const optimizedPrompt = /* your logic */ input;
    return {
      optimizedPrompt,
      changes: ['Applied my custom transformation'],
      confidence: 0.8,
      strategyId: myStrategy.id,
    };
  },
};

// Register it
import { PromptOptimizer, allStrategies } from 'prompt-optimize';
const optimizer = new PromptOptimizer({}, [...allStrategies, myStrategy]);
```

## Architecture

```
prompt-optimize/
├── src/
│   ├── types/          # TypeScript type definitions
│   ├── core/
│   │   ├── optimizer.ts  # Main PromptOptimizer class
│   │   ├── scorer.ts     # Heuristic prompt scoring
│   │   └── analyzer.ts   # Diagnostic analysis & task detection
│   ├── strategies/      # Built-in optimization strategies
│   │   ├── structure.ts
│   │   ├── clarity.ts
│   │   ├── role.ts
│   │   ├── constraints.ts
│   │   ├── cot.ts
│   │   ├── format.ts
│   │   ├── example.ts
│   │   └── meta.ts
│   ├── cli/             # CLI entry point
│   └── index.ts         # Public API
├── web/                 # React web UI
├── examples/            # Usage examples
└── docs/                # Documentation
```

## Roadmap

- [ ] LLM-powered optimization (use GPT/Claude to rewrite prompts)
- [ ] Prompt template library
- [ ] A/B testing support (compare prompt variants)
- [ ] Provider-specific optimizations (OpenAI vs Anthropic vs Google)
- [ ] Multi-language prompt support
- [ ] VS Code extension
- [ ] Benchmark suite against common prompt datasets

## 功能介绍

Prompt Optimize 是一个开源的提示词优化工具包，使用经过验证的策略帮助你编写更好的 LLM 提示词。

### 核心能力

- **8 种内置优化策略** — 结构化、清晰化、角色设定、约束添加、思维链、格式规范、示例引导、自我审查
- **多维度评分** — 从清晰度、具体性、结构、上下文、约束 5 个维度对提示词打分
- **智能诊断** — 自动分析提示词弱点并给出改进建议
- **任务类型检测** — 自动识别提示词的目标任务类型（分类、提取、代码生成等）
- **即插即用** — 简单的策略接口，轻松编写自定义策略
- **零 API 依赖** — 规则优化不需要任何 API Key

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT © 2024
