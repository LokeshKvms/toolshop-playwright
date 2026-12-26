import { mkdirSync, writeFileSync } from 'node:fs';
import { areas, readCases, type TestCase } from '../src/cases.ts';
import { caseUrl, issueUrl, REPO_URL } from '../src/config/links.ts';
import { readCaseResults } from './results.ts';

const OUTPUT_DIR = 'site';

const styles = `
:root { color-scheme: light dark; --line: light-dark(#d9dee6, #303846); --muted: light-dark(#5a6475, #9aa5b8); }
body { margin: 0 auto; max-width: 60rem; padding: 2rem 1rem 4rem; font: 1rem/1.5 system-ui, sans-serif; background: light-dark(#fff, #14181f); color: light-dark(#1b2230, #e6eaf1); }
h1 { margin: 0; font-size: 1.75rem; }
h2 { margin: 2.5rem 0 0.5rem; font-size: 1.15rem; }
p { margin: 0.5rem 0; color: var(--muted); }
a { color: light-dark(#2451b7, #8fb0ff); }
.table { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
th, td { padding: 0.45rem 0.75rem 0.45rem 0; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
th { color: var(--muted); font-weight: 500; }
th:nth-child(2) { width: 100%; }
td:not(:nth-child(2)) { white-space: nowrap; }
.passed { color: light-dark(#1d7a3e, #6fce8e); }
.failed { color: light-dark(#b92c2c, #ff8f8f); font-weight: 600; }
.known-bug { color: light-dark(#8a5a00, #e5b455); }
.not-run, .skipped { color: var(--muted); }
`;

function escape(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}

function link(url: string, text: string): string {
  return `<a href="${escape(url)}">${escape(text)}</a>`;
}

const cases = readCases();
const results = readCaseResults();

function outcome(testCase: TestCase): string {
  return results.get(testCase.id)?.outcome ?? 'not run';
}

function row(testCase: TestCase): string {
  const result = outcome(testCase);
  return `<tr>
<td>${link(caseUrl(testCase.file), testCase.id)}</td>
<td>${escape(testCase.title)}</td>
<td>${testCase.type}</td>
<td>${testCase.automation}</td>
<td class="${result.replace(' ', '-')}">${result}</td>
<td>${testCase.bugs.map((n) => link(issueUrl(n), `#${String(n)}`)).join(' ')}</td>
</tr>`;
}

function section(area: string): string {
  const rows = cases.filter((c) => c.area === area).map(row);
  return `<h2>${area}</h2>
<div class="table"><table>
<thead><tr><th>ID</th><th>Title</th><th>Type</th><th>Automation</th><th>Last result</th><th>Bugs</th></tr></thead>
<tbody>
${rows.join('\n')}
</tbody>
</table></div>`;
}

function count(result: string): string {
  return `${String(cases.filter((c) => outcome(c) === result).length)} ${result}`;
}

const automated = cases.filter((c) => c.automation === 'automated').length;
const summary = ['passed', 'known bug', 'failed', 'skipped', 'not run'].map(count).join(', ');
const updated = `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`;

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Toolshop test coverage</title>
<style>${styles}</style>
</head>
<body>
<h1>Toolshop test coverage</h1>
<p>${String(cases.length)} cases, ${String(automated)} automated: ${summary}.</p>
<p>Updated ${updated}. ${link('allure/index.html', 'Full test report')}, ${link(REPO_URL, 'source on GitHub')}.</p>
${areas.map(section).join('\n')}
</body>
</html>
`;

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(`${OUTPUT_DIR}/index.html`, page);
console.log(`Wrote ${OUTPUT_DIR}/index.html`);
