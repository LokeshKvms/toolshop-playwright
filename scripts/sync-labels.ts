import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';
import { gh } from './github.ts';

const labelsSchema = z.array(
  z.object({ name: z.string(), color: z.string(), description: z.string() }),
);

const wanted = labelsSchema.parse(parse(readFileSync('.github/labels.yml', 'utf8')));
const existing = z
  .array(z.object({ name: z.string() }))
  .parse(JSON.parse(gh('label', 'list', '--limit', '200', '--json', 'name')));

for (const { name, color, description } of wanted) {
  gh('label', 'create', name, '--color', color, '--description', description, '--force');
}

const wantedNames = new Set(wanted.map((label) => label.name));
for (const { name } of existing) {
  if (!wantedNames.has(name)) {
    gh('label', 'delete', name, '--yes');
  }
}
