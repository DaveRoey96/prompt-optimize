// Barrel export for all built-in strategies
export { structureStrategy } from './structure.js';
export { clarityStrategy } from './clarity.js';
export { roleStrategy } from './role.js';
export { constraintsStrategy } from './constraints.js';
export { cotStrategy } from './cot.js';
export { formatStrategy } from './format.js';
export { exampleStrategy } from './example.js';
export { metaStrategy } from './meta.js';

import type { Strategy } from '../types/index.js';
import { structureStrategy } from './structure.js';
import { clarityStrategy } from './clarity.js';
import { roleStrategy } from './role.js';
import { constraintsStrategy } from './constraints.js';
import { cotStrategy } from './cot.js';
import { formatStrategy } from './format.js';
import { exampleStrategy } from './example.js';
import { metaStrategy } from './meta.js';

/** All built-in strategies in a convenient array */
export const allStrategies: Strategy[] = [
  structureStrategy,
  clarityStrategy,
  roleStrategy,
  constraintsStrategy,
  cotStrategy,
  formatStrategy,
  exampleStrategy,
  metaStrategy,
];
