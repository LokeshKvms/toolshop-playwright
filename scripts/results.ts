import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { caseIdFromTag } from '../src/cases.ts';

const RESULTS_DIR = 'allure-results';
const NO_MESSAGE = 'No error recorded. A test marked as an expected failure may have passed.';

const resultSchema = z.object({
  historyId: z.string(),
  name: z.string(),
  status: z.enum(['passed', 'failed', 'broken', 'skipped', 'unknown']),
  start: z.number(),
  statusDetails: z.object({ message: z.string().optional() }).default({}),
  labels: z.array(z.object({ name: z.string(), value: z.string() })),
  links: z.array(z.object({ type: z.string().optional(), url: z.string() })),
});

type TestResult = z.infer<typeof resultSchema>;

export type Outcome = 'failed' | 'known bug' | 'skipped' | 'passed';

export interface CaseResult {
  outcome: Outcome;
  failures: { test: string; message: string }[];
}

const outcomesWorstFirst: Outcome[] = ['failed', 'known bug', 'skipped', 'passed'];

function lastAttempts(): TestResult[] {
  if (!existsSync(RESULTS_DIR)) {
    return [];
  }
  const latest = new Map<string, TestResult>();
  for (const name of readdirSync(RESULTS_DIR).filter((file) => file.endsWith('-result.json'))) {
    const result = resultSchema.parse(JSON.parse(readFileSync(join(RESULTS_DIR, name), 'utf8')));
    const previous = latest.get(result.historyId);
    if (!previous || result.start > previous.start) {
      latest.set(result.historyId, result);
    }
  }
  return [...latest.values()];
}

function outcomeOf(result: TestResult): Outcome {
  if (result.status === 'skipped') {
    return 'skipped';
  }
  if (result.status !== 'passed') {
    return 'failed';
  }
  return result.links.some((link) => link.type === 'issue') ? 'known bug' : 'passed';
}

export function readCaseResults(): Map<string, CaseResult> {
  const cases = new Map<string, CaseResult>();
  for (const result of lastAttempts()) {
    const id = result.labels
      .filter((label) => label.name === 'tag')
      .map((label) => caseIdFromTag(label.value))
      .find((tag) => tag !== undefined);
    if (!id) {
      continue;
    }
    const outcome = outcomeOf(result);
    const { outcome: previous, failures } = cases.get(id) ?? { outcome, failures: [] };
    if (outcome === 'failed') {
      failures.push({ test: result.name, message: result.statusDetails.message ?? NO_MESSAGE });
    }
    const worst = outcomesWorstFirst.find((o) => o === outcome || o === previous) ?? outcome;
    cases.set(id, { outcome: worst, failures });
  }
  return cases;
}
