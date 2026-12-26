import process from 'node:process';
import { defineConfig } from 'allure';
import { readCases } from './src/cases.ts';

const automatedCases = readCases().filter((c) => c.automation === 'automated').length;

export default defineConfig({
  name: 'Toolshop tests',
  output: './site/allure',
  historyPath: './history.jsonl',
  historyLimit: 50,
  plugins: {
    awesome: { options: { groupBy: ['feature'] } },
  },
  qualityGate: {
    rules: [{ maxFailures: 0, ...(process.env.CI ? { minTestsCount: automatedCases } : {}) }],
  },
});
