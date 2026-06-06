import { optimize, PromptOptimizer, allStrategies } from '../src/index.js';

// Quick usage - optimize a prompt with all default strategies
const result = await optimize('write a blog post about AI');

console.log('Original:', result.original);
console.log('Optimized:', result.optimized);
console.log('Improvement:', (result.improvementScore * 100).toFixed(1) + '%');
console.log('Steps:', result.steps.length);

// Advanced usage - custom configuration
const optimizer = new PromptOptimizer(
  {
    strategies: ['clarity-directive', 'role-persona', 'format-output'],
    maxStrategies: 3,
    minConfidence: 0.5,
  },
  allStrategies,
);

const result2 = await optimizer.optimize('help me with python code', {
  provider: 'openai',
  taskType: 'code',
});

console.log('Optimized (code):', result2.optimized);

// Just score and analyze without optimizing
const score = optimizer.score('translate this text');
console.log('Score:', score);

const findings = optimizer.analyze('translate this text');
console.log('Findings:', findings);
