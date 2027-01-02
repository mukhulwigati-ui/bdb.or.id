import test from 'node:test';
import assert from 'node:assert/strict';
import { publicPublishedReadConfig } from '../lib/public-published-sanity.ts';

test('public list query uses read-only anonymous published perspective with fresh data', () => {
  const cfg = publicPublishedReadConfig({});
  assert.deepEqual(cfg, {
    projectId: 'ks29gg6v',
    dataset: 'production',
    useCdn: false,
    apiVersion: '2026-08-31',
    perspective: 'published',
  });
  assert(!Object.hasOwn(cfg, 'token'));
});

test('public project/dataset overrides are honored without inheriting any credential', () => {
  const cfg = publicPublishedReadConfig({
    NEXT_PUBLIC_SANITY_PROJECT_ID: 'test123',
    NEXT_PUBLIC_SANITY_DATASET: 'preview',
    SANITY_API_TOKEN: 'synthetic-test-only-token',
    SANITY_API_WRITE_TOKEN: 'synthetic-test-only-write-token',
    SANITY_API_READ_TOKEN: 'synthetic-test-only-read-token',
  });
  assert.equal(cfg.projectId, 'test123');
  assert.equal(cfg.dataset, 'preview');
  assert.equal(cfg.perspective, 'published');
  assert(!Object.hasOwn(cfg, 'token'));
});
