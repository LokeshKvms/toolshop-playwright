import { execFileSync } from 'node:child_process';

export function gh(...args: string[]): string {
  return execFileSync('gh', args, { encoding: 'utf8' });
}
