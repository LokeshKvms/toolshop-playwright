import { readCases } from '../src/cases.ts';
import { caseUrl } from '../src/config/links.ts';
import { gh } from './github.ts';

const area = process.env.AREA ?? 'all';
const includeAutomated = process.env.INCLUDE_AUTOMATED === 'true';

const selected = readCases().filter(
  (c) => (area === 'all' || c.area === area) && (includeAutomated || c.automation !== 'automated'),
);
if (selected.length === 0) {
  throw new Error(`No cases to run for area ${area}`);
}

const checklist = selected.map((c) => `- [ ] [${c.id}](${caseUrl(c.file)}) ${c.title}`);
const body = [
  'Tick each case that passes. For a failure, open a bug and link it next to the case.',
  '',
  ...checklist,
].join('\n');
const today = new Date().toISOString().slice(0, 10);

console.log(
  gh(
    'issue',
    'create',
    '--title',
    `Manual run ${today}: ${area}`,
    '--body',
    body,
    '--label',
    'type:run',
  ),
);
