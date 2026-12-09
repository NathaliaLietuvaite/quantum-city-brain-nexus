import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readRepositoryStatus } from './repository-status.ts';

test('repository metadata reports the actual commit and its timestamp without claiming live sync', () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const git = (args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  const metadata = readRepositoryStatus(root);
  assert.equal(metadata.commit, git(['rev-parse', 'HEAD']));
  assert.equal(metadata.committedAt, git(['log', '-1', '--format=%cI']));
  assert.equal(metadata.status, 'available');
  assert.equal(metadata.liveSyncVerified, false);
});

test('missing Git metadata never invents a synchronized status or timestamp', () => {
  assert.deepEqual(readRepositoryStatus('/tmp/qcb-nonexistent-repository'), {
    commit: null, committedAt: null, status: 'unavailable', liveSyncVerified: false,
  });
});