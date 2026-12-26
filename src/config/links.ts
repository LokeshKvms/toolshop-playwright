export const REPO_URL = 'https://github.com/LokeshKvms/toolshop-playwright';

export function issueUrl(number: number): string {
  return `${REPO_URL}/issues/${String(number)}`;
}

export function caseUrl(file: string): string {
  return `${REPO_URL}/blob/main/${file}`;
}

export function knownBug(number: number) {
  return { type: 'issue', description: issueUrl(number) };
}
