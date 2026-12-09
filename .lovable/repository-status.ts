import { execFileSync } from 'node:child_process';

export function readRepositoryStatus(root: string) {
  try {
    const output = execFileSync('git', ['log', '-1', '--format=%H%n%cI'], {
      cwd: root, encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    const [commit, committedAt] = output.split('\n');
    if (!commit || !/^[a-f0-9]{40}$/.test(commit) || !committedAt || Number.isNaN(Date.parse(committedAt))) {
      throw new Error('Invalid repository metadata');
    }
    return { commit, committedAt, status: 'available' as const, liveSyncVerified: false as const };
  } catch {
    return { commit: null, committedAt: null, status: 'unavailable' as const, liveSyncVerified: false as const };
  }
}