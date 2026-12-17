import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CASE_STUDIES } from './studioData';

test('CASE_STUDIES features Jains Computer as the most recent case study', () => {
  assert.ok(CASE_STUDIES.length >= 6, 'Expected at least 6 case studies');
  const first = CASE_STUDIES[0];
  assert.equal(first.id, 'jains-computer');
  assert.equal(first.year, '2026');
  assert.equal(first.liveUrl, 'https://jainscomputer.com/');
});

test('all CASE_STUDIES have unique IDs and existing local image assets', () => {
  const ids = new Set<string>();
  for (const study of CASE_STUDIES) {
    assert.ok(!ids.has(study.id), `Duplicate case study id: ${study.id}`);
    ids.add(study.id);

    const relPath = study.image.replace(/^\//, '');
    const fullPath = path.resolve(process.cwd(), relPath);
    assert.ok(fs.existsSync(fullPath), `Missing image asset for ${study.id}: ${fullPath}`);
    assert.ok(study.architectureMetrics.length === 3, `Expected 3 metrics for ${study.id}`);
    assert.ok(study.architectureLayers.length >= 3, `Expected architecture layers for ${study.id}`);
  }
});
