import { z } from 'zod';
import { readCases, type TestCase } from '../src/cases.ts';
import { caseUrl } from '../src/config/links.ts';
import { gh } from './github.ts';
import { readCaseResults, type CaseResult } from './results.ts';

const LABEL = 'ci-failure';
const MAX_ISSUES = 10;

const openIssuesSchema = z.array(z.object({ number: z.number(), title: z.string() }));

const runUrl = process.env.RUN_URL ?? '';
const results = readCaseResults();
const failing = readCases().flatMap((testCase) => {
  const result = results.get(testCase.id);
  return result?.outcome === 'failed' ? [{ testCase, result }] : [];
});
const openIssues = openIssuesSchema.parse(
  JSON.parse(gh('issue', 'list', '--label', LABEL, '--limit', '200', '--json', 'number,title')),
);

function report(title: string, body: string, labels: string[]): void {
  const existing = openIssues.find((issue) => issue.title === title);
  if (existing) {
    gh('issue', 'comment', String(existing.number), '--body', body);
    console.log(`Updated #${String(existing.number)} ${title}`);
    return;
  }
  gh('issue', 'create', '--title', title, '--body', body, '--label', labels.join(','));
  console.log(`Created ${title}`);
}

function describe(testCase: TestCase, result: CaseResult): string {
  const failures = result.failures.map(
    ({ test, message }) => `**${test}**\n\n~~~text\n${message.slice(0, 2000)}\n~~~`,
  );
  return [
    `[${testCase.id}](${caseUrl(testCase.file)}) failed in the [nightly run](${runUrl}).`,
    ...failures,
  ].join('\n\n');
}

if (failing.length === 0) {
  report(
    'Nightly failure: no failing case',
    `The [nightly run](${runUrl}) failed, but no test case did. Check its log.`,
    [LABEL],
  );
} else if (failing.length > MAX_ISSUES) {
  const list = failing.map(({ testCase }) => `- ${testCase.id} ${testCase.title}`).join('\n');
  report(
    'Nightly failure: many cases',
    `${String(failing.length)} cases failed in the [nightly run](${runUrl}).\n\n${list}`,
    [LABEL],
  );
} else {
  for (const { testCase, result } of failing) {
    report(`Nightly failure: ${testCase.id} ${testCase.title}`, describe(testCase, result), [
      LABEL,
      `area:${testCase.area}`,
    ]);
  }
}
