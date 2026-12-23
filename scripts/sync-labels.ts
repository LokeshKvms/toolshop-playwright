import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';

const labelsSchema = z.array(
  z.object({ name: z.string(), color: z.string(), description: z.string() }),
);

const wanted = labelsSchema.parse(parse(readFileSync('.github/labels.yml', 'utf8')));
const existing = z.array(z.object({ name: z.string() })).parse(
  JSON.parse(
    execFileSync('gh', ['label', 'list', '--limit', '200', '--json', 'name'], {
      encoding: 'utf8',
    }),
  ),
);

for (const label of wanted) {
  execFileSync(
    'gh',
    [
      'label',
      'create',
      label.name,
      '--color',
      label.color,
      '--description',
      label.description,
      '--force',
    ],
    { stdio: 'inherit' },
  );
}

const wantedNames = new Set(wanted.map((label) => label.name));
for (const { name } of existing) {
  if (!wantedNames.has(name)) {
    execFileSync('gh', ['label', 'delete', name, '--yes'], { stdio: 'inherit' });
  }
}
