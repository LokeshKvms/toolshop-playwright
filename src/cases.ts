import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';

export const CASES_DIR = 'test-docs/cases';

export const areas = ['auth', 'catalog', 'cart', 'checkout', 'admin', 'platform'] as const;
const types = ['api', 'ui', 'e2e'] as const;

export const caseSchema = z.object({
  id: z.string().regex(/^TC-\d{4}$/),
  title: z.string().min(1),
  area: z.enum(areas),
  type: z.enum(types),
  automation: z.enum(['automated', 'manual', 'planned']),
  bugs: z.array(z.number().int().positive()).default([]),
});

export type TestCase = z.infer<typeof caseSchema> & { file: string };

function readCase(file: string): TestCase {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'));
  if (!match?.[1]) {
    throw new Error(`${file}: missing front matter`);
  }
  const parsed = caseSchema.safeParse(parse(match[1]));
  if (!parsed.success) {
    throw new Error(`${file}: ${z.prettifyError(parsed.error)}`);
  }
  return { ...parsed.data, file };
}

export function readCases(): TestCase[] {
  return readdirSync(CASES_DIR, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.md'))
    .map((name) => readCase(`${CASES_DIR}/${name.replaceAll('\\', '/')}`))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function caseIdFromTag(tag: string): string | undefined {
  return /^@?(TC-\d{4})$/.exec(tag)?.[1];
}
